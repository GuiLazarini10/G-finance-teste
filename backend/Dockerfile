# syntax=docker/dockerfile:1
FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY package.json package-lock.json* yarn.lock* pnpm-lock.yaml* ./

# Prefer npm; fall back if lockfiles differ
RUN if [ -f package-lock.json ]; then npm ci; \
    elif [ -f yarn.lock ]; then yarn --frozen-lockfile; \
    elif [ -f pnpm-lock.yaml ]; then corepack enable && pnpm i --frozen-lockfile; \
    else npm i; fi

COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src

EXPOSE 3001

CMD ["sh", "-c", "npx prisma migrate deploy --skip-generate || npx prisma db push --skip-generate; npm run dev"]
