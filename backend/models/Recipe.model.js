import mongoose from "mongoose";

const recipeIngredientSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.01,
    },
    unit: {
      type: String,
      required: true,
      enum: ["g", "kg", "ml", "l", "piece", "cup", "tbsp", "tsp"],
    },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    region: {
      type: String,
      required: true,
      trim: true,
    },
    mealType: {
      type: String,
      required: true,
      enum: ["breakfast", "lunch", "dinner", "snack"],
    },
    dietTag: {
      type: String,
      required: true,
      enum: ["veg", "egg", "non-veg"],
    },
    prepTimeMinutes: {
      type: Number,
      required: true,
      min: 0,
    },
    cookTimeMinutes: {
      type: Number,
      required: true,
      min: 1,
    },
    servings: {
      type: Number,
      required: true,
      min: 1,
    },
    ingredients: {
      type: [recipeIngredientSchema],
      validate: (items) => items.length > 0,
    },
    instructions: {
      type: [String],
      required: true,
      validate: (steps) => steps.length > 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Recipe", recipeSchema);