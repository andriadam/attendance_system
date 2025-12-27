FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY nest-cli.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY apps/api-gateway ./apps/api-gateway
COPY libs ./libs

# Build application
RUN npm run build api-gateway

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "dist/apps/api-gateway/main"]