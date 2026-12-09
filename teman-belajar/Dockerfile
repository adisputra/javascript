# Satu layanan = satu container (Rencana Bab 7)
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY . .
ARG SITE_URL=https://temanbelajar.com
ENV SITE_URL=$SITE_URL NODE_ENV=production PORT=3100 DATA_DIR=/data
RUN node build.js && mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 3100
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3100/ >/dev/null || exit 1
CMD ["node", "server.js"]
