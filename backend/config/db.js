import mongoose from "mongoose";

let connectPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    const msg = "MONGODB_URI is missing. Add it to your environment variables.";
    console.error(msg);
    if (!process.env.VERCEL) process.exit(1);
    throw new Error(msg);
  }

  if (!connectPromise) {
    connectPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 10000 })
      .then((conn) => {
        console.log(`DB CONNECTED -> ${conn.connection.name}`);
        return conn;
      })
      .catch((err) => {
        connectPromise = null;
        console.error("DB connection failed:", err.message);
        if (!process.env.VERCEL) process.exit(1);
        throw err;
      });
  }

  return connectPromise;
};
