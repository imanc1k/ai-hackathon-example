# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS node
FROM ghcr.io/pavlentiyys/ai-hackathon-base:latest
COPY --from=node /usr/local/bin/node /usr/local/bin/node
WORKDIR /qadam
COPY index.html style.css app.js theme.js examples.js quiz.js lessons.js studio.js server.mjs tutor.mjs ./
COPY data/train.csv ./data/train.csv
COPY fonts/ ./fonts/
COPY videos/ ./videos/
COPY docker/start.sh /qadam/start.sh
COPY docker/lookup-static.bin docker/lookup-dynamic.bin /qadam/lookup/
COPY models/ /qadam/models/
ENV QADAM_ENGINE=llama QADAM_HOST=0.0.0.0 QADAM_PORT=8000
EXPOSE 8000
ENTRYPOINT ["/bin/sh", "/qadam/start.sh"]

