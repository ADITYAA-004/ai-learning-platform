#!/bin/bash
# MINIMAL STABLE VERSION - QUICK START SCRIPT

echo "🚀 Starting Minimal Ed-Tech Platform..."
echo ""

# Kill any existing processes
echo "🛑 Stopping existing processes..."
taskkill /F /IM node.exe 2>/dev/null || true
sleep 2

# Start Backend
echo "▶️ Starting Backend (Port 5000)..."
cd backend
start cmd.exe /K "npm start"
sleep 5

# Start Frontend
echo "▶️ Starting Frontend (Port 3000)..."
cd ../v0-ai-learning-platform
start cmd.exe /K "npm run dev"

echo ""
echo "✅ Both servers starting..."
echo ""
echo "📍 Frontend: http://localhost:3000"
echo "📍 Backend: http://localhost:5000/api"
echo ""
echo "🧪 Test in browser:"
echo "   1. Open http://localhost:3000"
echo "   2. Go to Browse Courses"
echo "   3. Login as student"
echo "   4. Enroll in a course"
echo "   5. Go to My Courses"
echo ""
echo "⏰ Give servers 10 seconds to start..."
