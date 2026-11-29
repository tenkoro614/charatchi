FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY firebase.config.json ./
COPY server ./server
COPY public ./public
ENV HOST=0.0.0.0 PORT=8080 CHARATCHI_DATA_DIR=/data
EXPOSE 8080
CMD ["node", "server/index.mjs"]
