
import mongoose from "mongoose";

const { Schema } = mongoose;

const colorwaySchema = new Schema(
  {
    name: { type: String, required: true },
    hex: { type: String, required: true }
  },
  { _id: false }
);

const measurementSchema = new Schema(
  {
    chest: { type: Number, required: true },
    waist: { type: Number, required: true },
    shoulder: { type: Number, required: true },
    length: { type: Number, required: true }
  },
  { _id: false }
);

const sizeSpecsSchema = new Schema(
  {
    XS: measurementSchema,
    S: measurementSchema,
    M: measurementSchema,
    L: measurementSchema,
    XL: measurementSchema
  },
  { _id: false }
);

const productSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    subtitle: { type: String, required: true },
    brand: { type: String, required: true },

    category: {
      type: String,
      enum: ["outerwear", "tops", "bottoms", "dresses", "footwear", "accessories"],
      required: true
    },

    slot: {
      type: String,
      enum: ["outerwear", "top", "bottom", "footwear", "accessory"],
      required: true
    },

    gender: {
      type: String,
      enum: ["women", "men", "kids", "unisex"],
      required: true
    },

    price: { type: Number, required: true },
    compareAtPrice: Number,

    image: { type: String, required: true },
    gallery: [String],

    colorways: [colorwaySchema],
    sizes: [String],
    occasions: [String],
    weather: [String],
    palettes: [String],

    dominantHex: String,
    fabric: String,
    care: String,
    fitStyle: {
      type: String,
      enum: ["Structured", "Relaxed", "Tailored", "Oversized"]
    },

    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    trueToSizePct: { type: Number, default: 0 },

    badge: String,
    isTrending: { type: Boolean, default: false },
    newArrival: { type: Boolean, default: false },

    description: String,
    stylistNote: String,

    sizeSpecs: sizeSpecsSchema
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

export default Product;
