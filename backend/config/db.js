import mongoose from "mongoose";

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error(
      "MONGODB_URI is missing. Add it to backend/.env (see .env.example)."
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`DB CONNECTED -> ${mongoose.connection.name}`);
  } catch (err) {
    console.error("\nDB connection failed:", err.message);
    console.error("Checklist:");
    console.error(" 1. Atlas > Network Access > add your IP (or 0.0.0.0/0 for dev)");
    console.error(" 2. Atlas > Database Access > user + password are correct");
    console.error(" 3. Special characters in the password are URL-encoded (@ -> %40)");
    console.error(" 4. URI looks like mongodb+srv://USER:PASS@cluster0.xxxx.mongodb.net/InvoiceData");
    process.exit(1);
  }
};
