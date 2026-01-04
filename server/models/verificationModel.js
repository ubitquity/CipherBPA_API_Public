const mongoose = require("mongoose");

const verificationSchema = mongoose.Schema(
  {
    documentHash: {
      type: String,
      required: true,
      index: true,
    },
    propertyId: {
      type: String,
      index: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    blockchain: {
      network: {
        type: String,
        enum: ["nftitle", "ethereum", "polygon"],
        default: "nftitle",
      },
      transactionHash: String,
      blockNumber: Number,
      timestamp: Date,
      contractAddress: String,
    },
    property: {
      address: String,
      city: String,
      state: String,
      zipCode: String,
      county: String,
      parcelNumber: String,
      legalDescription: String,
    },
    document: {
      type: {
        type: String,
        enum: ["title_policy", "deed", "mortgage", "lien", "easement", "other"],
      },
      issuer: String,
      issueDate: Date,
      expirationDate: Date,
    },
    metadata: {
      fileSize: Number,
      mimeType: String,
      pageCount: Number,
    },
    accessCount: {
      type: Number,
      default: 0,
    },
    lastAccessed: Date,
  },
  {
    timestamps: true,
  }
);

// Index for efficient lookups
verificationSchema.index({ documentHash: 1, "blockchain.network": 1 });
verificationSchema.index({ propertyId: 1 });
verificationSchema.index({ "property.parcelNumber": 1 });

module.exports = mongoose.model("Verification", verificationSchema);
