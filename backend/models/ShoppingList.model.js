import mongoose from "mongoose"


const shoppingItemSchema = new mongoose.Schema({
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
    checked: {
        type: Boolean,
        default: false,
    },
    sourceRecipeIds: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Recipe",
        },
    ],
})

const shoppingListSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: [shoppingItemSchema],
  },
  { timestamps: true }
);

export default mongoose.model("ShoppingList", shoppingListSchema)