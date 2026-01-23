const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
console.log("✅ RUNNING THIS FILE:", __filename);


// ✅ Critical environment variable validation
if (!process.env.GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY missing from environment variables");
  console.error("Please add GEMINI_API_KEY=your-gemini-key-here to your .env file");
  process.exit(1);
}

if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI missing from environment variables");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET missing from environment variables");
  process.exit(1);
}

const app = express();

// ✅ CORS Configuration - Allow frontend to connect
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001"
      ];
      
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`⚠️ CORS blocked request from: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    exposedHeaders: ["Content-Length", "X-JSON-Response-Length"],
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// ✅ Serve static files from uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date().toISOString() });
});

// ✅ Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
// app.use('/api/course', require('./routes/courseContentRoutes')); // Disabled - using courseRoutes instead
app.use('/api/enroll', require('./routes/enrollmentRoutes'));
app.use('/api/progress', require('./routes/progressRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes')); // File upload routes

// ✅ Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ✅ Root Test Route
app.get("/", (req, res) => {
  res.json({ message: "API is running! 🚀" });
});

// ✅ MongoDB Connection with proper error handling
(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");

    mongoose.connection.on("error", (err) => {
      console.error("⚠️  MongoDB connection error:", err.message);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️  MongoDB disconnected");
    });

    process.on("SIGINT", async () => {
      await mongoose.connection.close();
      console.log("MongoDB connection closed due to app termination");
      process.exit(0);
    });
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    console.error(
      "⚠️  Server will continue running but database operations will fail"
    );
  }
})();

// ✅ Global error handler middleware
app.use((err, req, res, next) => {
  console.error("❌ Unhandled error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// ✅ 404 handler (KEEP THIS LAST)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  🚀 API Server Running!                ║
║  URL: http://localhost:${PORT}              ║
║  Health: http://localhost:${PORT}/api/health║
║  CORS: http://localhost:3000 (allowed)║
╚════════════════════════════════════════╝
  `);
  console.log('✅ Environment:', {
    NODE_ENV: process.env.NODE_ENV,
    MONGO_CONNECTED: mongoose.connection.readyState === 1 ? 'Yes' : 'No',
    CORS_ENABLED: true,
    API_ROUTES: ['/auth', '/users', '/courses', '/enroll', '/progress', '/ai', '/upload']
  });
});
