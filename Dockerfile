# Build the application with all dependencies, then ship only production dependencies.
FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build
RUN npm prune --omit=dev

# Run the production Next.js server.
FROM node:22-bookworm-slim AS runner

WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

COPY --from=build --chown=node:node /app/package.json ./package.json
COPY --from=build --chown=node:node /app/package-lock.json ./package-lock.json
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/next.config.mjs ./next.config.mjs
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/src/data/categories.js ./src/data/categories.js
COPY --from=build --chown=node:node /app/src/data/brands.js ./src/data/brands.js
COPY --from=build --chown=node:node /app/.next ./.next

USER node
EXPOSE 3000

CMD ["npm", "start"]
