import mongoose from "mongoose"

const kitchenItemSchema = new mongoose.Schema({
  ingredientKey: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: /^[a-z0-9-]+$/,
  },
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
  useByDate: {
    type: String,
    match: /^\d{4}-\d{2}-\d{2}$/,
  },
});

const kitchenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: [kitchenItemSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Kitchen", kitchenSchema);