ARG NODE_IMAGE=node:20-bookworm-slim
FROM ${NODE_IMAGE}
ARG INSTALL_RUNTIME_DEPS=true
WORKDIR /app
RUN if [ "$INSTALL_RUNTIME_DEPS" = true ]; then apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*; fi
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm","run","start"]
