const mongoose = require("mongoose");

const integrationSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Integration name is required"],
      unique: true,
    },
    displayName: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    type: {
      type: String,
      enum: ["closing_room", "title_production", "settlement", "blockchain", "storage", "other"],
      required: true,
    },
    category: {
      type: String,
      enum: ["title", "escrow", "lender", "blockchain", "cloud", "other"],
      default: "other",
    },
    vendor: {
      name: String,
      website: String,
      supportEmail: String,
    },
    capabilities: [{
      type: String,
      enum: [
        "batch_email_export",
        "api_integration",
        "webhook_support",
        "pdf_attachment",
        "hyperlink_export",
        "real_time_sync",
      ],
    }],
    status: {
      type: String,
      enum: ["active", "beta", "deprecated", "coming_soon"],
      default: "active",
    },
    logoUrl: String,
    documentationUrl: String,
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Integration", integrationSchema);
