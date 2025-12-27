FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY nest-cli.json ./

RUN npm ci

COPY apps/file-service ./apps/file-service
COPY libs ./libs

RUN npm run build file-service

# Create uploads directory
RUN mkdir -p /app/uploads

EXPOSE 3004

CMD ["node", "dist/apps/file-service/main"]