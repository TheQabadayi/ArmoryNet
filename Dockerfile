FROM node:22-alpine AS frontend-builder
WORKDIR /build/frontend
COPY app/frontend/package*.json ./
RUN npm ci
COPY app/frontend/ ./
RUN npm run build

FROM node:22-alpine
WORKDIR /app/backend

RUN npm install -g pm2

COPY app/backend/package*.json ./
RUN npm ci --omit=dev

COPY app/backend/ ./
COPY --from=frontend-builder /build/frontend/dist /app/frontend/dist

RUN mkdir -p /app/backend/logs /app/backend/data

EXPOSE 2345

CMD ["pm2-runtime", "start", "ecosystem.config.cjs"]
