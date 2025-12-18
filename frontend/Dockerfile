# syntax=docker/dockerfile:1
FROM node:20-alpine

WORKDIR /app

# Dependencies layer
COPY package.json package-lock.json* yarn.lock* pnpm-lock.yaml* ./
RUN if [ -f package-lock.json ]; then npm ci; \
    elif [ -f yarn.lock ]; then yarn --frozen-lockfile; \
    elif [ -f pnpm-lock.yaml ]; then corepack enable && pnpm i --frozen-lockfile; \
    else npm i; fi

# App sources
COPY . .

EXPOSE 5173

# Run Vite dev server on all interfaces
CMD ["npm", "run", "dev", "--", "--host"]
