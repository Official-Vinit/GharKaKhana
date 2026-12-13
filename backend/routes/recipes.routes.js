import express from "express";
import requireAuth from "../middlewares/auth.middleware.js";
import { getRecipes, getSuggestions, getRecipeDetails, addMissingToShoppingList, cookRecipe } from "../controllers/recipe.controllers.js";

const router = express.Router();

router.get("/", requireAuth, getRecipes);
router.get("/suggestions", requireAuth, getSuggestions);
router.get("/:recipeId", requireAuth, getRecipeDetails);
router.post("/:recipeId/shopping", requireAuth, addMissingToShoppingList);
router.post("/:recipeId/cook", requireAuth, cookRecipe);

export default router;
