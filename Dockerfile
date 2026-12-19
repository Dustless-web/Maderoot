FROM node:24-slim

WORKDIR /app

# Install dependencies (including sharp native binary for Linux)
COPY package*.json ./
RUN npm ci

# Copy application source and pre-built local WebP assets
COPY index.html tsconfig.json tsconfig.server.json vite.config.ts ./
COPY shared ./shared
COPY server ./server
COPY src ./src
COPY public ./public

# Build client SPA (dist/client) and server bundle (dist-server/index.js)
RUN npm run build

ENV NODE_ENV=production
ENV PORT=4000
ENV DATA_DIR=/app/data
ENV COOKIE_SECURE=true
ENV SHOW_DEMO_ACCOUNTS=true

EXPOSE 4000

CMD ["node", "dist-server/index.js"]
