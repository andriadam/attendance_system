FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY nest-cli.json ./

RUN npm ci

COPY apps/attendance-service ./apps/attendance-service
COPY libs ./libs

RUN npm run build attendance-service

EXPOSE 3003

CMD ["node", "dist/apps/attendance-service/main"]