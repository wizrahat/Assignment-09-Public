import mongoose from "mongoose";

export async function dbConnect() {
  try {
    const conn = await mongoose.connect(
      String(process.env.MONGODB_CONNECTION_STRING),
      {
        tls: true,
        tlsAllowInvalidCertificates: true, // Bypass certificate issues
        serverSelectionTimeoutMS: 5000,
      }
    );
    return conn;
  } catch (err) {
    return { error: err };
  }
}
