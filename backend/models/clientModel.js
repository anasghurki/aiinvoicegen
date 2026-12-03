import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    owner: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    company: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

clientSchema.index({ owner: 1, name: 1 });

const Client = mongoose.models.Client || mongoose.model("Client", clientSchema);
export default Client;
