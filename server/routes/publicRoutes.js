/**
 * CipherBPA Public API Routes
 * Open access endpoints with rate limiting
 * Base path: /public/v1
 */

const express = require("express");
const router = express.Router();

const {
  verifyDocument,
  lookupProperty,
  listIntegrations,
  healthCheck,
  getApiInfo,
} = require("../controllers/publicController");

const {
  publicApiLimiter,
  publicDailyLimiter,
} = require("../middleware/rateLimitMiddleware");

// Apply rate limiting to all public routes
router.use(publicApiLimiter);
router.use(publicDailyLimiter);

/**
 * @route   GET /public/v1/verify/:documentHash
 * @desc    Verify a document on the NFTitle Network
 * @access  Public (rate limited)
 */
router.get("/verify/:documentHash", verifyDocument);

/**
 * @route   GET /public/v1/nftitle/lookup/:propertyId
 * @desc    Lookup property records by ID or parcel number
 * @access  Public (rate limited)
 */
router.get("/nftitle/lookup/:propertyId", lookupProperty);

/**
 * @route   GET /public/v1/integrations/list
 * @desc    List available closing room integrations
 * @access  Public (rate limited)
 */
router.get("/integrations/list", listIntegrations);

/**
 * @route   GET /public/v1/status/health
 * @desc    API health check
 * @access  Public (rate limited)
 */
router.get("/status/health", healthCheck);

/**
 * @route   GET /public/v1/info
 * @desc    API information and documentation
 * @access  Public (rate limited)
 */
router.get("/info", getApiInfo);

module.exports = router;
