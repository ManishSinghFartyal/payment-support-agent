FROM node:24-alpine AS web
WORKDIR /web
COPY web/package*.json ./
RUN npm ci
COPY web ./
RUN npm run build

FROM node:24-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server ./
COPY --from=web /web/dist/web/browser ./public
RUN mkdir /data && chown node /data
ENV DB_FILE=/data/support.db
USER node
EXPOSE 3000
CMD ["node", "index.ts"]
