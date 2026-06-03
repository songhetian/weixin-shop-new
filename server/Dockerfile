# Server Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY server/package*.json ./server/
RUN npm install
COPY . .
# Generate Prisma Client before building
RUN npx prisma generate --schema=server/prisma/schema.prisma
RUN npm run build --workspace=server

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/server/dist ./dist
COPY --from=builder /app/server/node_modules ./node_modules
COPY --from=builder /app/server/package*.json ./
EXPOSE 3000
CMD ["node", "dist/main"]
