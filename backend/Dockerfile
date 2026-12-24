FROM node:24-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production

COPY --chown=node:node package.json package-lock.json ./

RUN npm ci --omit=dev

COPY --chown=node:node src ./src
COPY --chown=node:node data ./data
COPY --chown=node:node documents ./documents
COPY --chown=node:node test ./test

USER node

EXPOSE 3000

CMD ["node", "src/server.js"]
