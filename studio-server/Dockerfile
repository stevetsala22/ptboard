# Studio video PT Board - Cloud Run. FFmpeg incluso nell'immagine (servira' dalla fase 4).
FROM node:22-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY public ./public
COPY private ./private
ENV NODE_ENV=production
USER node
CMD ["node", "src/index.js"]
