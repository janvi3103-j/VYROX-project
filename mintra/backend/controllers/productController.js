import Product from "../models/Product.js";

export async function getProducts(req, res, next) {
  try {
    const { category, gender, trending, isNew, search, occasion, palette, weather, maxPrice, slot } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (gender) filter.gender = gender;
    if (slot) filter.slot = slot;
    if (trending === "true") filter.isTrending = true;
    if (isNew === "true") filter.newArrival = true;
    if (occasion) filter.occasions = occasion;
    if (palette) filter.palettes = palette;
    if (weather) filter.weather = weather;
    if (maxPrice && Number.isFinite(Number(maxPrice))) filter.price = { $lte: Number(maxPrice) };
    if (search?.trim()) {
      const term = search.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["name", "subtitle", "brand", "description", "fabric"].map((field) => ({ [field]: { $regex: term, $options: "i" } }));
    }
    const products = await Product.find(filter).sort({ createdAt: 1 }).lean();
    res.json({ success: true, count: products.length, products: products.map(({ _id, __v, createdAt, updatedAt, newArrival, ...p }) => ({ ...p, isNew: newArrival })) });
  } catch (error) { next(error); }
}

export async function getProductBySlug(req, res, next) {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).lean();
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    const { _id, __v, createdAt, updatedAt, newArrival, ...result } = product;
    result.isNew = newArrival;
    res.json({ success: true, product: result });
  } catch (error) { next(error); }
}
