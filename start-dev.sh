#!/bin/bash

echo "🚀 Starting WFH Attendance System..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js v18 or higher.${NC}"
    exit 1
fi

# Check if MySQL is running
if ! command -v mysql &> /dev/null; then
    echo -e "${YELLOW}⚠️  MySQL command not found. Make sure MySQL is installed and running.${NC}"
else
    echo -e "${GREEN}✅ MySQL found${NC}"
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing root dependencies...${NC}"
    npm install
fi

# Check if frontend node_modules exists
if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}📦 Installing frontend dependencies...${NC}"
    cd frontend && npm install && cd ..
fi

# Create uploads directory if not exists
mkdir -p apps/file-service/uploads

echo ""
echo -e "${GREEN}✅ All dependencies installed${NC}"
echo ""
echo "🌐 Services will start on:"
echo "  - Frontend:          http://localhost:5173"
echo "  - API Gateway:       http://localhost:3000"
echo "  - API Documentation: http://localhost:3000/api/docs"
echo "  - Auth Service:      http://localhost:3001"
echo "  - Employee Service:  http://localhost:3002"
echo "  - Attendance Service: http://localhost:3003"
echo "  - File Service:      http://localhost:3004"
echo ""
echo "📋 Default Login:"
echo "  Username: admin"
echo "  Password: admin123"
echo ""
echo -e "${YELLOW}⏳ Starting all services... (this may take a moment)${NC}"
echo ""

# Start all services
npm run start:dev:all