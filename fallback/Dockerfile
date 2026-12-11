# Mesin cadangan Mediaraya: yt-dlp + ffmpeg di balik FastAPI.
FROM python:3.12-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg \
 && rm -rf /var/lib/apt/lists/* \
 && useradd --create-home --uid 10001 app

WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .

USER app
ENV PYTHONUNBUFFERED=1
EXPOSE 8000
# --no-access-log: URL permintaan tidak ditulis ke log.
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log", "--proxy-headers"]
