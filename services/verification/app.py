import base64, io, json, os, re, secrets, subprocess, threading
import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageOps
from fastapi import FastAPI, HTTPException, Header, UploadFile, File, Form, Depends
from pydantic import BaseModel
from vosk import Model, KaldiRecognizer

Image.MAX_IMAGE_PIXELS = 16_000_000
app = FastAPI(docs_url=None, redoc_url=None)
lock = threading.Lock()
detector = cv2.FaceDetectorYN.create('models/detector.onnx', '', (320, 320), .9)
recognizer = cv2.FaceRecognizerSF.create('models/recognizer.onnx', '')
voice = Model('models/vosk-model-small-fa-0.42')

def authenticate(x_verification_secret: str = Header(default='')):
    expected = os.environ.get('VERIFICATION_SERVICE_SECRET', '')
    if len(expected) < 32 or not secrets.compare_digest(expected, x_verification_secret):
        raise HTTPException(403, 'Unauthorized')

class FaceInput(BaseModel):
    image: str
    reference: list[float] | None = None

def encode_face(encoded):
    try:
        if len(encoded) > 7_000_000: raise ValueError()
        content = base64.b64decode(encoded, validate=True)
        with Image.open(io.BytesIO(content)) as source:
            if source.format not in ['JPEG', 'PNG', 'WEBP']: raise ValueError()
            image = ImageOps.exif_transpose(source).convert('RGB')
            image.thumbnail((1024, 1024))
            pixels = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
            with lock:
                detector.setInputSize((pixels.shape[1], pixels.shape[0]))
                _, faces = detector.detect(pixels)
                if faces is None or len(faces) != 1:
                    raise HTTPException(422, 'تصویر باید دقیقاً یک چهرهٔ واضح داشته باشد.')
                feature = recognizer.feature(recognizer.alignCrop(pixels, faces[0])).flatten()
            output = io.BytesIO()
            image.save(output, format='JPEG', quality=90)
            return feature, base64.b64encode(output.getvalue()).decode()
    except HTTPException: raise
    except Exception: raise HTTPException(422, 'عکس معتبر و واضح انتخاب کنید.')

@app.get('/health')
def health(): return {'ready': True}

@app.get('/ready', dependencies=[Depends(authenticate)])
def readiness(): return {'ready': True}

@app.post('/face', dependencies=[Depends(authenticate)])
def face(body: FaceInput):
    feature, image = encode_face(body.image)
    if body.reference is None:
        return {'embedding': feature.tolist(), 'image': image, 'mime': 'image/jpeg'}
    reference = np.asarray(body.reference, dtype=np.float32)
    if reference.shape != feature.shape or not np.isfinite(reference).all():
        raise HTTPException(422, 'عکس مرجع معتبر نیست؛ عکس پرسنلی را دوباره ثبت کنید.')
    score = float(np.dot(reference, feature) / (np.linalg.norm(reference) * np.linalg.norm(feature)))
    return {'matched': score >= float(os.environ.get('FACE_MATCH_THRESHOLD', '.363'))}

def normalize(text):
    return re.sub(r'[^\w\s]', '', text.replace('ي', 'ی').replace('ك', 'ک').replace('\u200c', ' ')).split()

@app.post('/voice', dependencies=[Depends(authenticate)])
async def speech(file: UploadFile = File(...), expected: str = Form(...)):
    content = await file.read(5_000_001)
    if not content or len(content) > 5_000_000 or len(expected) > 200:
        raise HTTPException(422, 'صدای کوتاه و معتبر ضبط کنید.')
    try:
        decoded = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-i', 'pipe:0', '-t', '12', '-ar', '16000', '-ac', '1', '-f', 's16le', 'pipe:1'], input=content, capture_output=True, timeout=15, check=True).stdout
        rec = KaldiRecognizer(voice, 16000)
        rec.AcceptWaveform(decoded)
        text = json.loads(rec.FinalResult()).get('text', '')
        return {'matched': ''.join(normalize(text)) == ''.join(normalize(expected)), 'transcript': text}
    except Exception: raise HTTPException(422, 'پردازش صدا ناموفق بود؛ دوباره ضبط کنید.')
