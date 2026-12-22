ARG PYTHON_IMAGE=python:3.11-slim@sha256:b7a9e5f6a93d6d4a31f129bbd4bdee69efccb6ded0fb230d78aafaf37af98377
FROM ${PYTHON_IMAGE}
WORKDIR /service
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY download_models.py .
COPY model-cache/ model-cache/
RUN python download_models.py
COPY app.py .
EXPOSE 8001
CMD ["uvicorn","app:app","--host","0.0.0.0","--port","8001","--workers","1"]
