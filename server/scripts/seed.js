/**
 * Database Seeding Script for CipherBPA Public API
 * Populates the database with sample data for development/testing
 *
 * Usage: npm run seed
 */

require("dotenv").config();
const mongoose = require("mongoose");

const Integration = require("../models/integrationModel");
const Verification = require("../models/verificationModel");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/cipherbpa_public";

// Sample integrations data
const integrations = [
  {
    name: "qualia",
    displayName: "Qualia",
    description: "Modern title and escrow production platform with automated batch email export capabilities.",
    type: "closing_room",
    category: "title",
    vendor: {
      name: "Qualia Labs, Inc.",
      website: "https://www.qualia.com",
      supportEmail: "support@qualia.com",
    },
    capabilities: ["batch_email_export", "api_integration", "pdf_attachment", "hyperlink_export"],
    status: "active",
    isPublic: true,
  },
  {
    name: "resware",
    displayName: "ResWare",
    description: "Comprehensive title production software with extensive workflow automation.",
    type: "title_production",
    category: "title",
    vendor: {
      name: "Adeptive Software",
      website: "https://www.adeptivesoftware.com",
    },
    capabilities: ["batch_email_export", "webhook_support", "pdf_attachment"],
    status: "active",
    isPublic: true,
  },
  {
    name: "ramquest",
    displayName: "RamQuest",
    description: "Settlement and title production software for real estate professionals.",
    type: "settlement",
    category: "title",
    vendor: {
      name: "RamQuest Software",
      website: "https://www.ramquest.com",
    },
    capabilities: ["batch_email_export", "pdf_attachment", "hyperlink_export"],
    status: "active",
    isPublic: true,
  },
  {
    name: "softpro",
    displayName: "SoftPro",
    description: "Real estate closing and title software with integrated document management.",
    type: "closing_room",
    category: "title",
    vendor: {
      name: "SoftPro",
      website: "https://www.softprocorp.com",
    },
    capabilities: ["batch_email_export", "api_integration", "pdf_attachment"],
    status: "active",
    isPublic: true,
  },
  {
    name: "nftitle_network",
    displayName: "NFTitle Network",
    description: "Blockchain-based title registry for immutable document verification.",
    type: "blockchain",
    category: "blockchain",
    vendor: {
      name: "Ubitquity, LLC",
      website: "https://nftitlenetwork.com",
    },
    capabilities: ["api_integration", "real_time_sync", "webhook_support"],
    status: "active",
    isPublic: true,
  },
  {
    name: "google_workspace",
    displayName: "Google Workspace",
    description: "Cloud storage and collaboration platform for document management.",
    type: "storage",
    category: "cloud",
    vendor: {
      name: "Google LLC",
      website: "https://workspace.google.com",
    },
    capabilities: ["api_integration", "real_time_sync"],
    status: "active",
    isPublic: true,
  },
];

// Sample verification records
const verifications = [
  {
    documentHash: "0x7a8b9c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b",
    propertyId: "PROP-2024-001234",
    verified: true,
    blockchain: {
      network: "nftitle",
      transactionHash: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
      blockNumber: 1847293,
      timestamp: new Date("2024-12-15T10:30:00Z"),
      contractAddress: "0xNFTitle000000000000000000000000000001",
    },
    property: {
      address: "123 Main Street",
      city: "Miami",
      state: "FL",
      zipCode: "33101",
      county: "Miami-Dade",
      parcelNumber: "01-2345-678-9012",
    },
    document: {
      type: "title_policy",
      issuer: "First American Title",
      issueDate: new Date("2024-12-10"),
    },
  },
  {
    documentHash: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    propertyId: "PROP-2024-005678",
    verified: true,
    blockchain: {
      network: "nftitle",
      transactionHash: "0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321",
      blockNumber: 1847500,
      timestamp: new Date("2024-12-20T14:45:00Z"),
    },
    property: {
      address: "456 Oak Avenue",
      city: "Orlando",
      state: "FL",
      zipCode: "32801",
      county: "Orange",
      parcelNumber: "02-3456-789-0123",
    },
    document: {
      type: "deed",
      issuer: "Orange County Clerk",
      issueDate: new Date("2024-12-18"),
    },
  },
  {
    documentHash: "0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba",
    propertyId: "PROP-2024-009999",
    verified: true,
    blockchain: {
      network: "nftitle",
      transactionHash: "0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      blockNumber: 1848000,
      timestamp: new Date("2024-12-28T09:15:00Z"),
    },
    property: {
      address: "789 Palm Boulevard",
      city: "Tampa",
      state: "FL",
      zipCode: "33602",
      county: "Hillsborough",
      parcelNumber: "03-4567-890-1234",
    },
    document: {
      type: "title_policy",
      issuer: "Chicago Title",
      issueDate: new Date("2024-12-25"),
    },
  },
];

async function seedDatabase() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    // Clear existing data
    console.log("\nClearing existing data...");
    await Integration.deleteMany({});
    await Verification.deleteMany({});
    console.log("Existing data cleared");

    // Seed integrations
    console.log("\nSeeding integrations...");
    const createdIntegrations = await Integration.insertMany(integrations);
    console.log(`Created ${createdIntegrations.length} integrations`);

    // Seed verifications
    console.log("\nSeeding verification records...");
    const createdVerifications = await Verification.insertMany(verifications);
    console.log(`Created ${createdVerifications.length} verification records`);

    console.log("\n========================================");
    console.log("Database seeded successfully!");
    console.log("========================================");
    console.log("\nSample data for testing:");
    console.log(`  Document Hash: ${verifications[0].documentHash}`);
    console.log(`  Property ID: ${verifications[0].propertyId}`);
    console.log(`  Parcel Number: ${verifications[0].property.parcelNumber}`);
    console.log("\nTest endpoints:");
    console.log(`  GET /public/v1/verify/${verifications[0].documentHash}`);
    console.log(`  GET /public/v1/nftitle/lookup/${verifications[0].propertyId}`);
    console.log("  GET /public/v1/integrations/list");
    console.log("  GET /public/v1/status/health");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
