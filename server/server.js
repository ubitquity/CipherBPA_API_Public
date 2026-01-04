const express = require("express");
const dotenv = require("dotenv").config();
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");

const { errorHandler, notFound } = require("./middleware/errorMiddleware");
const connectDB = require("./config/db");
const routes = require("./routes");

const port = process.env.PORT || 5000;

// Connect to database
connectDB();

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || "*",
  methods: ["GET", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Accept"],
  exposedHeaders: [
    "X-RateLimit-Limit",
    "X-RateLimit-Remaining",
    "X-RateLimit-Reset",
    "X-Request-Id",
  ],
  credentials: false,
  maxAge: 86400,
}));

// Compression
app.use(compression());

// Request logging
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("combined"));
}

// Body parsing (minimal - public API is read-only)
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));

// Request ID middleware
app.use((req, res, next) => {
  req.requestId = `pub-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  res.set("X-Request-Id", req.requestId);
  next();
});

// Trust proxy for rate limiting behind reverse proxy
app.set("trust proxy", 1);

// Mount API routes
app.use(routes);

// Error handlers
app.use(notFound);
app.use(errorHandler);

// Start server
const server = app.listen(port, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   ██████╗██╗██████╗ ██╗  ██╗███████╗██████╗                  ║
║  ██╔════╝██║██╔══██╗██║  ██║██╔════╝██╔══██╗                 ║
║  ██║     ██║██████╔╝███████║█████╗  ██████╔╝                 ║
║  ██║     ██║██╔═══╝ ██╔══██║██╔══╝  ██╔══██╗                 ║
║  ╚██████╗██║██║     ██║  ██║███████╗██║  ██║                 ║
║   ╚═════╝╚═╝╚═╝     ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝                 ║
║                                                               ║
║   ██████╗ ██████╗  █████╗                                    ║
║   ██╔══██╗██╔══██╗██╔══██╗                                   ║
║   ██████╔╝██████╔╝███████║                                   ║
║   ██╔══██╗██╔═══╝ ██╔══██║                                   ║
║   ██████╔╝██║     ██║  ██║                                   ║
║   ╚═════╝ ╚═╝     ╚═╝  ╚═╝                                   ║
║                                                               ║
║   PUBLIC API v1.0.0                                          ║
║                                                               ║
╠═══════════════════════════════════════════════════════════════╣
║  Server running on port ${port}                                  ║
║  Environment: ${(process.env.NODE_ENV || "development").padEnd(42)}║
╠═══════════════════════════════════════════════════════════════╣
║  ENDPOINTS:                                                   ║
║  GET /public/v1/verify/:hash      - Verify document           ║
║  GET /public/v1/nftitle/lookup/:id - Lookup property          ║
║  GET /public/v1/integrations/list - List integrations         ║
║  GET /public/v1/status/health     - Health check              ║
║  GET /public/v1/info              - API info                  ║
╠═══════════════════════════════════════════════════════════════╣
║  Rate Limits: 30 req/min | 1000 req/day                       ║
╚═══════════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

module.exports = app;
