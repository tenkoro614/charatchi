FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
# firebase.config.json is each deployer's own (not in the repository); the bracket makes it optional.
COPY package.json package-lock.json firebase.config.jso[n] ./
RUN npm ci --omit=dev
COPY server ./server
COPY public ./public
ENV HOST=0.0.0.0 PORT=8080 CHARATCHI_DATA_DIR=/data
EXPOSE 8080
CMD ["node", "server/index.mjs"]
