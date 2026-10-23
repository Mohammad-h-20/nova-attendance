import gzip, hashlib, json, pathlib, shutil, time, urllib.request, zipfile
root = pathlib.Path('models')
root.mkdir(exist_ok=True)
files = {
    'detector.onnx': 'https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx',
    'recognizer.onnx': 'https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_recognition_sface/face_recognition_sface_2021dec.onnx',
    'voice.zip': 'https://alphacephei.com/vosk/models/vosk-model-small-fa-0.42.zip',
}
manifest = {}
for name, url in files.items():
    target = root / name
    for attempt in range(3):
        try:
            cached = pathlib.Path('model-cache') / name
            if cached.exists():
                shutil.copyfile(cached, target)
            else:
                with urllib.request.urlopen(url, timeout=180) as response, target.open('wb') as output:
                    expected = int(response.headers.get('Content-Length') or 0)
                    while chunk := response.read(1024 * 1024): output.write(chunk)
                if expected and target.stat().st_size != expected: raise RuntimeError('Incomplete model download')
                if target.open('rb').read(2) == b'\x1f\x8b': target.write_bytes(gzip.decompress(target.read_bytes()))
            if target.stat().st_size < 10000: raise RuntimeError('Invalid model download')
            if name.endswith('.zip') and not zipfile.is_zipfile(target): raise RuntimeError('Incomplete or invalid model archive')
            break
        except Exception:
            if attempt == 2: raise
            time.sleep(2)
    manifest[name] = {'source': url, 'sha256': hashlib.sha256(target.read_bytes()).hexdigest()}
    if name.endswith('.zip'):
        with zipfile.ZipFile(target) as archive:
            for member in archive.namelist():
                if not (root / member).resolve().is_relative_to(root.resolve()): raise RuntimeError('Invalid archive path')
            archive.extractall(root)
        target.unlink()
(root / 'versions.json').write_text(json.dumps(manifest, indent=2))
