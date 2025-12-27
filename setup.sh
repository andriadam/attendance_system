#!/bin/bash

echo "🚀 Setting up WFH Attendance System..."

# Backend setup
echo "📦 Setting up backend..."
cd backend
cp .env.example .env
npm install

# Frontend setup
echo "📦 Setting up frontend..."
cd ../frontend
npm install

# Start Docker services
echo "🐳 Starting Docker services..."
cd ..
docker-compose up -d mysql

echo "⏳ Waiting for MySQL to be ready..."
sleep 30

# Run migrations
echo "🗄️ Running database migrations..."
cd backend
npm run typeorm migration:run

echo "✅ Setup complete!"
echo ""
echo "To start the application:"
echo "1. Backend: cd backend && npm run start:dev"
echo "2. Frontend: cd frontend && npm run dev"
echo ""
echo "Access the application at: http://localhost:5173"
echo "API Documentation at: http://localhost:3000/api/docs"