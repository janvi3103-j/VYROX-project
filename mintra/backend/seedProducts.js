import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "node:dns";
import Product from "./models/Product.js";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

dotenv.config();

try {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing. Copy .env.example to .env and set it.");
  const catalogUrl = new URL("../frontend/src/data/products.ts", import.meta.url);
  const desktopCatalogUrl = new URL("../styleiq-updated/temp/src/data/products.ts", import.meta.url);
  const { PRODUCTS } = await import(existsSync(fileURLToPath(catalogUrl)) ? catalogUrl.href : desktopCatalogUrl.href);
  dns.setServers((process.env.DNS_SERVERS || "1.1.1.1,8.8.8.8").split(",").map((server) => server.trim()).filter(Boolean));
  await mongoose.connect(process.env.MONGO_URI);
  const ops = PRODUCTS.map((product) => {
    const { isNew, ...catalogFields } = product;
    return { updateOne: { filter: { id: product.id }, update: { $set: { ...catalogFields, newArrival: Boolean(isNew) } }, upsert: true } };
  });
  if (ops.length) await Product.bulkWrite(ops, { ordered: false });
  console.log(`Upserted ${ops.length} catalog products; database now contains ${await Product.countDocuments()}.`);
} catch (error) {
  console.error("Product seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
