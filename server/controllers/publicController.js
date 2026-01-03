const asyncHandler = require("express-async-handler");
const os = require("os");
const Verification = require("../models/verificationModel");
const Integration = require("../models/integrationModel");

// Store for uptime tracking
const serverStartTime = Date.now();

/**
 * @desc    Verify document by hash
 * @route   GET /public/v1/verify/:documentHash
 * @access  Public
 */
const verifyDocument = asyncHandler(async (req, res) => {
  const { documentHash } = req.params;
  const startTime = Date.now();

  if (!documentHash || documentHash.length < 10) {
    res.status(400);
    throw new Error("Invalid document hash. Must be at least 10 characters.");
  }

  // Find verification record
  const verification = await Verification.findOne({ documentHash });

  if (!verification) {
    return res.status(404).json({
      success: false,
      verified: false,
      message: "Document not found in NFTitle Network registry",
      documentHash,
      timestamp: new Date().toISOString(),
      processingTime: `${Date.now() - startTime}ms`,
    });
  }

  // Update access metrics
  await Verification.findByIdAndUpdate(verification._id, {
    $inc: { accessCount: 1 },
    lastAccessed: new Date(),
  });

  res.json({
    success: true,
    verified: verification.verified,
    documentHash,
    network: verification.blockchain?.network || "nftitle",
    timestamp: verification.blockchain?.timestamp || verification.createdAt,
    block: verification.blockchain?.blockNumber || null,
    transactionHash: verification.blockchain?.transactionHash || null,
    document: verification.document
      ? {
          type: verification.document.type,
          issueDate: verification.document.issueDate,
        }
      : null,
    processingTime: `${Date.now() - startTime}ms`,
  });
});

/**
 * @desc    Lookup property by ID
 * @route   GET /public/v1/nftitle/lookup/:propertyId
 * @access  Public
 */
const lookupProperty = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;
  const { includeHistory = false } = req.query;
  const startTime = Date.now();

  if (!propertyId || propertyId.length < 3) {
    res.status(400);
    throw new Error("Invalid property ID");
  }

  // Search by propertyId or parcel number
  const records = await Verification.find({
    $or: [
      { propertyId },
      { "property.parcelNumber": propertyId },
    ],
    verified: true,
  })
    .select("-__v -accessCount -lastAccessed")
    .sort({ createdAt: -1 })
    .limit(includeHistory === "true" ? 50 : 1);

  if (!records || records.length === 0) {
    return res.status(404).json({
      success: false,
      message: "No verified records found for this property",
      propertyId,
      timestamp: new Date().toISOString(),
      processingTime: `${Date.now() - startTime}ms`,
    });
  }

  const latestRecord = records[0];

  res.json({
    success: true,
    propertyId,
    property: latestRecord.property || null,
    latestDocument: {
      hash: latestRecord.documentHash,
      type: latestRecord.document?.type,
      issuer: latestRecord.document?.issuer,
      issueDate: latestRecord.document?.issueDate,
      verified: latestRecord.verified,
      blockchain: {
        network: latestRecord.blockchain?.network,
        transactionHash: latestRecord.blockchain?.transactionHash,
        blockNumber: latestRecord.blockchain?.blockNumber,
        timestamp: latestRecord.blockchain?.timestamp,
      },
    },
    recordCount: records.length,
    history:
      includeHistory === "true"
        ? records.slice(1).map((r) => ({
            hash: r.documentHash,
            type: r.document?.type,
            issueDate: r.document?.issueDate,
            verified: r.verified,
            registeredAt: r.createdAt,
          }))
        : undefined,
    timestamp: new Date().toISOString(),
    processingTime: `${Date.now() - startTime}ms`,
  });
});

/**
 * @desc    List available integrations
 * @route   GET /public/v1/integrations/list
 * @access  Public
 */
const listIntegrations = asyncHandler(async (req, res) => {
  const { type, category, status = "active" } = req.query;
  const startTime = Date.now();

  const filter = { isPublic: true };

  if (type) filter.type = type;
  if (category) filter.category = category;
  if (status) filter.status = status;

  const integrations = await Integration.find(filter)
    .select("name displayName description type category capabilities status vendor.website logoUrl")
    .sort({ displayName: 1 });

  // Group by type
  const grouped = integrations.reduce((acc, int) => {
    if (!acc[int.type]) acc[int.type] = [];
    acc[int.type].push({
      name: int.name,
      displayName: int.displayName,
      description: int.description,
      category: int.category,
      capabilities: int.capabilities,
      status: int.status,
      website: int.vendor?.website,
      logo: int.logoUrl,
    });
    return acc;
  }, {});

  res.json({
    success: true,
    total: integrations.length,
    integrations: grouped,
    types: Object.keys(grouped),
    note: "CipherBPA works with any closing software capable of sending batch records via email",
    timestamp: new Date().toISOString(),
    processingTime: `${Date.now() - startTime}ms`,
  });
});

/**
 * @desc    Health check endpoint
 * @route   GET /public/v1/status/health
 * @access  Public
 */
const healthCheck = asyncHandler(async (req, res) => {
  const startTime = Date.now();

  // Check database connectivity
  let dbStatus = "connected";
  let dbLatency = 0;

  try {
    const dbStart = Date.now();
    await Verification.findOne().limit(1).lean();
    dbLatency = Date.now() - dbStart;
  } catch (error) {
    dbStatus = "disconnected";
  }

  const uptime = Date.now() - serverStartTime;
  const uptimeFormatted = formatUptime(uptime);

  res.json({
    success: true,
    status: dbStatus === "connected" ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    uptime: uptimeFormatted,
    uptimeMs: uptime,
    version: process.env.npm_package_version || "1.0.0",
    services: {
      api: {
        status: "operational",
        latency: `${Date.now() - startTime}ms`,
      },
      database: {
        status: dbStatus,
        latency: `${dbLatency}ms`,
      },
      nftitleNetwork: {
        status: "operational",
        network: "mainnet",
      },
    },
    system: {
      nodeVersion: process.version,
      platform: process.platform,
      memory: {
        used: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        total: `${Math.round(os.totalmem() / 1024 / 1024)}MB`,
      },
    },
  });
});

/**
 * @desc    Get API information
 * @route   GET /public/v1/info
 * @access  Public
 */
const getApiInfo = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    api: {
      name: "CipherBPA Public API",
      version: "1.0.0",
      description: "Public endpoints for document verification and NFTitle Network lookups",
    },
    endpoints: [
      {
        method: "GET",
        path: "/public/v1/verify/:documentHash",
        description: "Verify a document by its hash on the NFTitle Network",
        parameters: {
          documentHash: "The SHA-256 hash of the document (required)",
        },
        rateLimit: "30 requests/minute",
      },
      {
        method: "GET",
        path: "/public/v1/nftitle/lookup/:propertyId",
        description: "Lookup property records by property ID or parcel number",
        parameters: {
          propertyId: "Property ID or parcel number (required)",
          includeHistory: "Include historical records (optional, default: false)",
        },
        rateLimit: "30 requests/minute",
      },
      {
        method: "GET",
        path: "/public/v1/integrations/list",
        description: "List available closing room integrations",
        parameters: {
          type: "Filter by type (optional)",
          category: "Filter by category (optional)",
          status: "Filter by status (optional, default: active)",
        },
        rateLimit: "30 requests/minute",
      },
      {
        method: "GET",
        path: "/public/v1/status/health",
        description: "Check API health status",
        rateLimit: "30 requests/minute",
      },
    ],
    rateLimits: {
      perMinute: 30,
      perDay: 1000,
    },
    documentation: "https://docs.cipherbpa.io/public-api",
    support: "api-support@cipherbpa.io",
    timestamp: new Date().toISOString(),
  });
});

/**
 * Helper function to format uptime
 */
function formatUptime(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ${hours % 24}h ${minutes % 60}m`;
  if (hours > 0) return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

module.exports = {
  verifyDocument,
  lookupProperty,
  listIntegrations,
  healthCheck,
  getApiInfo,
};
