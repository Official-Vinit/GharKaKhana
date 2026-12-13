import ingredients from "../data/ingredients.js";

function matchRecipeToKitchen(recipe, kitchenItems) {
  const kitchenByName = new Map();

  for (const item of kitchenItems) {
    const stored = kitchenByName.get(item.displayName);

    if (!stored) {
      kitchenByName.set(item.displayName, {
        quantity: item.quantity,
        unit: item.unit,
        unitMismatch: false,
        useByDates: item.useByDate ? [item.useByDate] : [],
      });
    } else {
      if (stored.unit !== item.unit) {
        stored.unitMismatch = true;
      } else {
        stored.quantity += item.quantity;
      }

      if (item.useByDate) {
        stored.useByDates.push(item.useByDate);
      }
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const lastUseSoonDate = new Date();
  lastUseSoonDate.setUTCDate(lastUseSoonDate.getUTCDate() + 3);
  const useSoonLimit = lastUseSoonDate.toISOString().slice(0, 10);

  let availableQuantityPercent = 0;
  let availableIngredientCount = 0;
  let presentIngredientCount = 0;
  let useSoonIngredientCount = 0;

  const ingredientBreakdown = recipe.ingredients.map((required) => {
    const catalogItem = ingredients.find(
      (item) => item.displayName === required.displayName
    );
    const stored = kitchenByName.get(required.displayName);

    if (!catalogItem || catalogItem.unit !== required.unit) {
      return { ...required.toObject(), status: "quantity-check" };
    }

    if (!stored) {
      return {
        ...required.toObject(),
        availableQuantity: 0,
        missingQuantity: required.quantity,
        status: "missing",
      };
    }

    if (stored.unitMismatch || stored.unit !== required.unit) {
      return { ...required.toObject(), status: "quantity-check" };
    }

    const availableQuantity = stored.quantity;
    const missingQuantity = Math.max(0, required.quantity - availableQuantity);

    availableQuantityPercent += Math.min(
      availableQuantity / required.quantity,
      1
    );

    if (availableQuantity > 0) {
      presentIngredientCount += 1;
    }

    if (missingQuantity === 0) {
      availableIngredientCount += 1;
    }

    if (
      availableQuantity > 0 &&
      stored.useByDates.some((date) => date >= today && date <= useSoonLimit)
    ) {
      useSoonIngredientCount += 1;
    }

    return {
      ...required.toObject(),
      availableQuantity,
      missingQuantity,
      status: missingQuantity === 0 ? "available" : "insufficient",
    };
  });

  return {
    ingredientBreakdown,
    availableQuantityPercent:
      recipe.ingredients.length === 0
        ? 0
        : ingredientBreakdown.every((item) => item.status === "available")
          ? 100
          : Math.min(99, Math.floor(
            (availableQuantityPercent / recipe.ingredients.length) * 100
          )),
    availableIngredientCount,
    presentIngredientCount,
    useSoonIngredientCount,
  };
}

export { matchRecipeToKitchen };
