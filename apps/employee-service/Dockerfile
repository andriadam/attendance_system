FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY nest-cli.json ./

RUN npm ci

COPY apps/employee-service ./apps/employee-service
COPY libs ./libs

RUN npm run build employee-service

EXPOSE 3002

CMD ["node", "dist/apps/employee-service/main"]