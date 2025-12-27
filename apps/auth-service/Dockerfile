FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY nest-cli.json ./

RUN npm ci

COPY apps/auth-service ./apps/auth-service
COPY libs ./libs

RUN npm run build auth-service

EXPOSE 3001

CMD ["node", "dist/apps/auth-service/main"]