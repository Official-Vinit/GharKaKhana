import Recipe from "../models/Recipe.model.js";
import User from "../models/Users.model.js";
import {
  getVisibleDietTags,
  getDietPriority,
} from "../services/dietPreference.service.js";
import Kitchen from "../models/Kitchens.model.js";
import { matchRecipeToKitchen } from "../services/recipeMatching.service.js";
import mongoose from "mongoose";
import ShoppingList from "../models/ShoppingList.model.js";


const mealTypes = ["breakfast", "lunch", "dinner", "snack"];

async function getRecipes(req, res) {
  try {
    const user = await User.findById(req.userId).select("dietPreference");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const { search, mealType } = req.query;

    if (mealType && !mealTypes.includes(mealType)) {
      return res.status(400).json({ message: "Choose a valid meal type." });
    }

    if (search !== undefined && (typeof search !== "string" || search.length > 100)) {
      return res.status(400).json({ message: "Search must be 100 characters or fewer." });
    }

    const query = {
      active: true,
      dietTag: { $in: getVisibleDietTags(user.dietPreference) },
    };

    if (mealType) query.mealType = mealType;

    if (search?.trim()) {
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.title = { $regex: safeSearch, $options: "i" };
    }

    const recipes = await Recipe.find(query).lean();

    recipes.sort(
        (a, b) =>
            getDietPriority(user.dietPreference, a.dietTag) -
            getDietPriority(user.dietPreference, b.dietTag)
    );
    return res.json({ recipes });
  } catch (error) {
    return res.status(500).json({ message: "Could not load recipes." });
  }
}
async function getSuggestions(req, res) {
  try {
    const user = await User.findById(req.userId).select("dietPreference");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const kitchen = await Kitchen.findOne({ userId: req.userId });
    const kitchenItems = kitchen ? kitchen.items : [];

    const recipes = await Recipe.find({
      active: true,
      dietTag: { $in: getVisibleDietTags(user.dietPreference) },
    });

    const suggestions = recipes.map((recipe) => ({
      ...recipe.toObject(),
      ...matchRecipeToKitchen(recipe, kitchenItems),
    }));

    suggestions.sort((a, b) => {
      if (a.useSoonIngredientCount !== b.useSoonIngredientCount) {
        return b.useSoonIngredientCount - a.useSoonIngredientCount;
      }

      if (a.availableQuantityPercent !== b.availableQuantityPercent) {
        return b.availableQuantityPercent - a.availableQuantityPercent;
      }

      if (a.availableIngredientCount !== b.availableIngredientCount) {
        return b.availableIngredientCount - a.availableIngredientCount;
      }

      const aTime = a.prepTimeMinutes + a.cookTimeMinutes;
      const bTime = b.prepTimeMinutes + b.cookTimeMinutes;

      if (aTime !== bTime) return aTime - bTime;

      return (
        getDietPriority(user.dietPreference, a.dietTag) -
        getDietPriority(user.dietPreference, b.dietTag)
      );
    });

    return res.json({ suggestions });
  } catch (error) {
    return res.status(500).json({ message: "Could not load recipe suggestions." });
  }
}

async function getRecipeDetails(req, res) {
  try {
    const { recipeId } = req.params;

    if (!mongoose.isValidObjectId(recipeId)) {
      return res.status(400).json({ message: "Invalid recipe ID." });
    }

    const user = await User.findById(req.userId).select("dietPreference");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const recipe = await Recipe.findOne({ _id: recipeId, active: true });

    if (
      !recipe ||
      !getVisibleDietTags(user.dietPreference).includes(recipe.dietTag)
    ) {
      return res.status(404).json({ message: "Recipe not found." });
    }

    const kitchen = await Kitchen.findOne({ userId: req.userId });
    const kitchenItems = kitchen ? kitchen.items : [];

    return res.json({
      recipe,
      match: matchRecipeToKitchen(recipe, kitchenItems),
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not load the recipe." });
  }
}

async function addMissingToShoppingList(req, res) {
  try {
    const { recipeId } = req.params;

    if (!mongoose.isValidObjectId(recipeId)) {
      return res.status(400).json({ message: "Invalid recipe ID." });
    }

    const user = await User.findById(req.userId).select("dietPreference");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const recipe = await Recipe.findOne({ _id: recipeId, active: true });

    if (
      !recipe ||
      !getVisibleDietTags(user.dietPreference).includes(recipe.dietTag)
    ) {
      return res.status(404).json({ message: "Recipe not found." });
    }

    const kitchen = await Kitchen.findOne({ userId: req.userId });
    const match = matchRecipeToKitchen(recipe, kitchen ? kitchen.items : []);

    const toAdd = match.ingredientBreakdown.filter(
      (item) =>
        (item.status === "missing" || item.status === "insufficient") &&
        item.missingQuantity > 0
    );

    let list = await ShoppingList.findOne({ userId: req.userId });

    if (!list) {
      list = new ShoppingList({ userId: req.userId, items: [] });
    }

    for (const item of toAdd) {
      const existing = list.items.find(
        (shoppingItem) => shoppingItem.displayName === item.displayName
      );

      if (existing) {
        existing.quantity += item.missingQuantity;
        existing.checked = false;

        if (!existing.sourceRecipeIds.some((id) => id.equals(recipe._id))) {
          existing.sourceRecipeIds.push(recipe._id);
        }
      } else {
        list.items.push({
          displayName: item.displayName,
          quantity: item.missingQuantity,
          unit: item.unit,
          sourceRecipeIds: [recipe._id],
        });
      }
    }

    if (toAdd.length > 0) {
      await list.save();
    }

    return res.json({
      items: list.items,
      addedCount: toAdd.length,
      message:
        toAdd.length === 0
          ? "There are no comparable missing quantities to add."
          : "Missing ingredients added to your shopping list.",
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Could not add those ingredient quantities." });
    }

    return res.status(500).json({ message: "Could not update your shopping list." });
  }
}

async function cookRecipe(req, res) {
  let session;

  try {
    const { recipeId } = req.params;
    if (!mongoose.isValidObjectId(recipeId)) {
      return res.status(400).json({ message: "Invalid recipe ID." });
    }

    session = await mongoose.startSession();
    let result;

    await session.withTransaction(async () => {
      const user = await User.findById(req.userId).select("dietPreference").session(session);
      if (!user) {
        throw Object.assign(new Error("User not found."), { status: 404 });
      }

      const recipe = await Recipe.findOne({ _id: recipeId, active: true }).session(session);
      if (!recipe || !getVisibleDietTags(user.dietPreference).includes(recipe.dietTag)) {
        throw Object.assign(new Error("Recipe not found."), { status: 404 });
      }

      const kitchen = await Kitchen.findOne({ userId: req.userId }).session(session);
      if (!kitchen) {
        throw Object.assign(new Error("Your kitchen has changed. Refresh and check the ingredients."), { status: 409 });
      }

      for (const required of recipe.ingredients) {
        const matchingItems = kitchen.items
          .filter((item) => item.displayName === required.displayName && item.unit === required.unit)
          .sort((a, b) => (a.useByDate || "9999-12-31").localeCompare(b.useByDate || "9999-12-31"));
        const available = matchingItems.reduce((total, item) => total + item.quantity, 0);

        if (available + 1e-9 < required.quantity) {
          throw Object.assign(
            new Error(`Not enough ${required.displayName} in your kitchen. Refresh the dashboard and try again.`),
            { status: 409 }
          );
        }

        let remaining = required.quantity;
        for (const item of matchingItems) {
          if (remaining <= 1e-9) break;

          if (item.quantity <= remaining + 1e-9) {
            remaining -= item.quantity;
            item.deleteOne();
          } else {
            item.quantity = Number((item.quantity - remaining).toFixed(4));
            remaining = 0;
          }
        }
      }

      await kitchen.save({ session });
      result = {
        message: `${recipe.title} is marked as cooked. The ingredients used have been deducted from your kitchen.`,
        items: kitchen.items,
      };
    });

    return res.json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Could not update your kitchen quantities." });
    }
    return res.status(500).json({ message: "Could not mark this recipe as cooked." });
  } finally {
    if (session) await session.endSession();
  }
}

export { getRecipes, getSuggestions, getRecipeDetails, addMissingToShoppingList, cookRecipe };
