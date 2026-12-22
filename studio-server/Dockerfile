# Studio video PT Board - Cloud Run.
# Etape 1 : compile whisper.cpp (transcription gratuite, sur le serveur, sans compte externe).
FROM node:22-slim AS whisper
RUN apt-get update \
 && apt-get install -y --no-install-recommends git cmake make g++ ca-certificates \
 && rm -rf /var/lib/apt/lists/*
RUN git clone --depth 1 --branch v1.9.6 https://github.com/ggml-org/whisper.cpp /w \
 && cmake -S /w -B /w/build -DGGML_NATIVE=OFF -DBUILD_SHARED_LIBS=OFF -DWHISPER_BUILD_TESTS=OFF -DCMAKE_BUILD_TYPE=Release \
 && cmake --build /w/build -j 4 --target whisper-cli

# Etape 2 : le serveur (Node + FFmpeg + whisper-cli). Le modele Whisper se telecharge a la premiere transcription.
FROM node:22-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
 && rm -rf /var/lib/apt/lists/*
COPY --from=whisper /w/build/bin/whisper-cli /usr/local/bin/whisper-cli
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY public ./public
COPY private ./private
COPY fonts ./fonts
ENV NODE_ENV=production
USER node
CMD ["node", "src/index.js"]
