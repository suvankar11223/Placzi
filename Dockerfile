# Stage 1: Build Frontend
FROM public.ecr.aws/docker/library/node:20-alpine AS frontend-builder

WORKDIR /app/Frontend
COPY Frontend/package*.json ./
RUN npm ci

COPY Frontend/ ./
ARG VITE_APP_URL=""
ARG VITE_BASE_URL=""
ENV VITE_APP_URL=${VITE_APP_URL}
ENV VITE_BASE_URL=${VITE_BASE_URL}
RUN npm run build

# Stage 2: Production Backend + Static Frontend
FROM public.ecr.aws/docker/library/node:20-slim AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5001

COPY Backend/package*.json ./
RUN npm ci --omit=dev

COPY Backend/src ./src
COPY --from=frontend-builder /app/Frontend/dist ./public

EXPOSE 5001

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5001) + '/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "src/index.js"]
