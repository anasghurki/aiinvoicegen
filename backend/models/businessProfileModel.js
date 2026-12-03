import mongoose from "mongoose";

const businessProfileSchema = new mongoose.Schema(
  {
    owner: { type: String, required: true, index: true },

    businessName: { type: String, required: true },
    email: { type: String, required: false, trim: true, lowercase: true, default: "" },
    address: { type: String, required: false, default: "" },
    phone: { type: String, required: false, default: "" },
    website: { type: String, required: false, default: "" },
    taxId: { type: String, required: false, default: "" },

    // Images
    logoUrl: { type: String, required: false, default: null },
    stampUrl: { type: String, required: false, default: null },
    signatureUrl: { type: String, required: false, default: null },

    signatureOwnerName: { type: String, required: false, default: "" },
    signatureOwnerTitle: { type: String, required: false, default: "" },

    defaultTaxPercent: { type: Number, required: false, default: 0 },
    defaultCurrency: { type: String, required: false, default: "USD" },
    defaultPaymentTerms: { type: String, required: false, default: "Net 30" },
    defaultTemplate: { type: String, required: false, default: "modern" },
  },
  {
    timestamps: true,
  }
);

const BusinessProfile =
  mongoose.models.BusinessProfile ||
  mongoose.model("BusinessProfile", businessProfileSchema);

export default BusinessProfile;
