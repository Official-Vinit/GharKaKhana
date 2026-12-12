import mongoose from "mongoose";
import dotenv from "dotenv";
import Recipe from "./models/Recipe.model.js";
import ingredients from "./data/ingredients.js";

dotenv.config();

function ingredient(displayName, quantity) {
  const catalogItem = ingredients.find(
    (item) => item.displayName === displayName
  );

  if (!catalogItem) {
    throw new Error(`Ingredient is missing from the catalog: ${displayName}`);
  }

  return {
    displayName: catalogItem.displayName,
    quantity,
    unit: catalogItem.unit,
  };
}

const recipes = [
  {
    title: "Kanda Poha",
    slug: "kanda-poha",
    description: "A light Maharashtra-style breakfast with flattened rice and onion.",
    region: "Maharashtra",
    mealType: "breakfast",
    dietTag: "veg",
    prepTimeMinutes: 10,
    cookTimeMinutes: 15,
    servings: 2,
    ingredients: [
      ingredient("Poha", 150),
      ingredient("Onion", 1),
      ingredient("Potato", 1),
      ingredient("Green chilli", 1),
      ingredient("Cooking oil", 15),
      ingredient("Cumin seeds", 1),
      ingredient("Turmeric powder", 0.5),
      ingredient("Salt", 1),
      ingredient("Lemon", 1),
      ingredient("Coriander leaves", 10),
    ],
    instructions: [
      "Rinse the poha briefly, drain it, and let it soften while you prepare the other ingredients.",
      "Heat the oil in a pan. Add cumin seeds, onion, potato, and green chilli. Cook until the potato is tender.",
      "Stir in turmeric and salt, then add the poha. Mix gently and cook for a few minutes.",
      "Serve with lemon juice and coriander leaves.",
    ],
  },
  {
    title: "Masala Omelette",
    slug: "masala-omelette",
    description: "A quick egg omelette with onion, tomato, chilli, and coriander.",
    region: "Pan-Indian",
    mealType: "breakfast",
    dietTag: "egg",
    prepTimeMinutes: 10,
    cookTimeMinutes: 8,
    servings: 1,
    ingredients: [
      ingredient("Egg", 2),
      ingredient("Onion", 0.5),
      ingredient("Tomato", 0.5),
      ingredient("Green chilli", 1),
      ingredient("Coriander leaves", 5),
      ingredient("Cooking oil", 5),
      ingredient("Salt", 0.25),
      ingredient("Red chilli powder", 0.25),
    ],
    instructions: [
      "Beat the eggs with salt and red chilli powder.",
      "Mix in the onion, tomato, green chilli, and coriander leaves.",
      "Heat the oil in a pan, pour in the egg mixture, and cook until set. Fold and serve.",
    ],
  },
  {
    title: "Toor Dal Tadka",
    slug: "toor-dal-tadka",
    description: "Comforting lentils finished with a simple onion and spice tempering.",
    region: "North India",
    mealType: "lunch",
    dietTag: "veg",
    prepTimeMinutes: 10,
    cookTimeMinutes: 35,
    servings: 3,
    ingredients: [
      ingredient("Toor dal", 180),
      ingredient("Onion", 1),
      ingredient("Tomato", 1),
      ingredient("Ginger", 5),
      ingredient("Garlic", 10),
      ingredient("Cooking oil", 15),
      ingredient("Cumin seeds", 1),
      ingredient("Turmeric powder", 0.5),
      ingredient("Red chilli powder", 0.5),
      ingredient("Salt", 1),
      ingredient("Coriander leaves", 10),
    ],
    instructions: [
      "Rinse the toor dal and cook it in a pot with water and turmeric until soft.",
      "Heat oil in a pan. Add cumin seeds, then cook the onion until soft.",
      "Add ginger, garlic, and tomato. Cook until the tomato softens, then stir in red chilli powder and salt.",
      "Mix the tempering into the cooked dal. Simmer briefly and finish with coriander leaves.",
    ],
  },
  {
    title: "Homestyle Chicken Curry",
    slug: "homestyle-chicken-curry",
    description: "A home-style chicken curry with tomato, ginger, garlic, and warm spices.",
    region: "North India",
    mealType: "dinner",
    dietTag: "non-veg",
    prepTimeMinutes: 15,
    cookTimeMinutes: 40,
    servings: 4,
    ingredients: [
      ingredient("Chicken", 500),
      ingredient("Onion", 2),
      ingredient("Tomato", 2),
      ingredient("Ginger", 10),
      ingredient("Garlic", 15),
      ingredient("Cooking oil", 30),
      ingredient("Cumin seeds", 1),
      ingredient("Turmeric powder", 0.5),
      ingredient("Red chilli powder", 1),
      ingredient("Salt", 1.5),
      ingredient("Coriander leaves", 15),
    ],
    instructions: [
      "Heat the oil in a pot. Add cumin seeds and onion, and cook until the onion is golden.",
      "Add ginger and garlic, then stir in the tomato, turmeric, red chilli powder, and salt. Cook until the tomato softens.",
      "Add the chicken and stir to coat it in the masala. Cover and cook, stirring occasionally, until the chicken is fully cooked.",
      "Finish with coriander leaves and serve.",
    ],
  },
];

async function seedRecipes() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const recipe of recipes) {
      await Recipe.updateOne(
        { slug: recipe.slug },
        { $set: recipe },
        { upsert: true, runValidators: true }
      );
    }

    console.log(`Seeded ${recipes.length} recipes.`);
  } catch (error) {
    console.error("Could not seed recipes:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedRecipes();