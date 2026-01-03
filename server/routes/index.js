/**
 * CipherBPA Public API Router
 *
 * This file mounts the public API routes.
 * All endpoints are under /public/v1/*
 */

const express = require("express");
const router = express.Router();

// Import public routes
const publicRoutes = require("./publicRoutes");

// Mount public API routes
router.use("/public/v1", publicRoutes);

// API root - provides overview
router.get("/", (req, res) => {
  res.json({
    success: true,
    name: "CipherBPA Public API",
    version: "1.0.0",
    description: "Open access API for document verification and NFTitle Network lookups",
    documentation: "https://docs.cipherbpa.io/public-api",
    endpoints: {
      verify: {
        method: "GET",
        path: "/public/v1/verify/:documentHash",
        description: "Verify document on NFTitle Network",
      },
      lookup: {
        method: "GET",
        path: "/public/v1/nftitle/lookup/:propertyId",
        description: "Lookup property records",
      },
      integrations: {
        method: "GET",
        path: "/public/v1/integrations/list",
        description: "List available integrations",
      },
      health: {
        method: "GET",
        path: "/public/v1/status/health",
        description: "API health status",
      },
      info: {
        method: "GET",
        path: "/public/v1/info",
        description: "API information",
      },
    },
    rateLimits: {
      perMinute: 30,
      perDay: 1000,
    },
    note: "For full API access including document upload and workflow automation, see our Private API documentation.",
  });
});

module.exports = router;
