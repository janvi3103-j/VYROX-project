import mongoose from "mongoose";
import dns from "node:dns";

export default async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");
  // Some Windows ISP DNS resolvers reject MongoDB Atlas SRV lookups. Use public
  // resolvers so the mongodb+srv URI can discover the cluster seed list.
  dns.setServers((process.env.DNS_SERVERS || "1.1.1.1,8.8.8.8").split(",").map((server) => server.trim()).filter(Boolean));
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: Number(process.env.DB_TIMEOUT_MS || 10000),
  });
  console.log(`MongoDB connected (${mongoose.connection.name})`);
}
