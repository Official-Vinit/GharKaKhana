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

export { getRecipes, getSuggestions, getRecipeDetails, addMissingToShoppingList};