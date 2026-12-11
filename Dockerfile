FROM node:24-slim AS frontend-build
WORKDIR /app/Angular
COPY Angular/package.json Angular/package-lock.json ./
RUN npm ci
COPY Angular/ ./
RUN npm run build

FROM node:24-slim AS backend-build
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci
COPY backend/ ./
RUN npm run build && npm prune --omit=dev

FROM node:24-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV JSON_SERVER_URL=http://127.0.0.1:3001
ENV STATIC_DIR=/app/Angular/dist/car-rental-crm/browser

COPY start-prod.cjs ./start-prod.cjs
COPY --from=backend-build /app/backend/package.json ./backend/package.json
COPY --from=backend-build /app/backend/node_modules ./backend/node_modules
COPY --from=backend-build /app/backend/dist ./backend/dist
COPY --from=backend-build /app/backend/data ./backend/data
COPY --from=frontend-build /app/Angular/dist/car-rental-crm/browser ./Angular/dist/car-rental-crm/browser

EXPOSE 3000
CMD ["node", "start-prod.cjs"]
