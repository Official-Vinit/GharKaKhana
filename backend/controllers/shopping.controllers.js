import ShoppingList from "../models/ShoppingList.model.js";
import ingredients from "../data/ingredients.js";
import mongoose from "mongoose"
import Kitchen from "../models/Kitchens.model.js"

async function getShoppingList(req, res) {
  try {
    const list = await ShoppingList.findOne({ userId: req.userId });
    return res.json({ items: list ? list.items : [] });
  } catch (error) {
    return res.status(500).json({ message: "Could not load your shopping list." });
  }
}

async function addShoppingItem(req, res) {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Please enter valid item details." });
    }

    const { displayName, quantity } = req.body;
    const allowedFields = ["displayName", "quantity"];

    if (Object.keys(req.body).some((field) => !allowedFields.includes(field))) {
      return res.status(400).json({ message: "Please enter valid item details." });
    }

    if (typeof displayName !== "string") {
      return res.status(400).json({ message: "Please choose an ingredient from the list." });
    }

    const ingredient = ingredients.find(
      (item) => item.displayName === displayName.trim()
    );

    if (!ingredient) {
      return res.status(400).json({ message: "Please choose an ingredient from the list." });
    }

    if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).json({ message: "Quantity must be greater than zero." });
    }

    let list = await ShoppingList.findOne({ userId: req.userId });

    if (!list) {
      list = new ShoppingList({ userId: req.userId, items: [] });
    }

    const existingItem = list.items.find(
      (item) => item.displayName === ingredient.displayName
    );

    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.checked = false;
    } else {
      list.items.push({
        displayName: ingredient.displayName,
        quantity,
        unit: ingredient.unit,
      });
    }

    await list.save();
    return res.status(201).json({ items: list.items });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Please check the item details." });
    }

    return res.status(500).json({ message: "Could not add the shopping item." });
  }
}
async function updateShoppingItem(req, res) {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Please provide valid item changes." });
    }

    const { itemId } = req.params;

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({ message: "Invalid shopping item ID." });
    }

    const fields = Object.keys(req.body);
    const allowedFields = ["quantity", "checked"];

    if (
      fields.length === 0 ||
      fields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({ message: "Please provide valid item changes." });
    }

    const list = await ShoppingList.findOne({ userId: req.userId });
    const item = list?.items.id(itemId);

    if (!item) {
      return res.status(404).json({ message: "Shopping item not found." });
    }

    if (req.body.quantity !== undefined) {
      const quantity = req.body.quantity;

      if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0) {
        return res.status(400).json({ message: "Quantity must be greater than zero." });
      }

      item.quantity = quantity;
    }

    if (req.body.checked !== undefined) {
      if (typeof req.body.checked !== "boolean") {
        return res.status(400).json({ message: "Checked must be true or false." });
      }

      item.checked = req.body.checked;
    }

    await list.save();
    return res.json({ items: list.items });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Please check the item details." });
    }

    return res.status(500).json({ message: "Could not update the shopping item." });
  }
}

async function deleteShoppingItem(req, res) {
  try {
    const { itemId } = req.params;

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({ message: "Invalid shopping item ID." });
    }

    const list = await ShoppingList.findOne({ userId: req.userId });
    const item = list?.items.id(itemId);

    if (!item) {
      return res.status(404).json({ message: "Shopping item not found." });
    }

    item.deleteOne();
    await list.save();

    return res.json({ items: list.items });
  } catch (error) {
    return res.status(500).json({ message: "Could not remove the shopping item." });
  }
}

async function receiveShoppingItem(req, res) {
  let session;

  try {
    session = await mongoose.startSession();
    const { itemId } = req.params;

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({ message: "Invalid shopping item ID." });
    }

    let response;

    await session.withTransaction(async () => {
      const list = await ShoppingList.findOne({ userId: req.userId }).session(session);
      const item = list?.items.id(itemId);

      if (!item) {
        throw Object.assign(new Error("Shopping item not found."), { status: 404 });
      }

      if (!item.checked) {
        throw Object.assign(new Error("Mark the item as purchased first."), { status: 400 });
      }

      const ingredient = ingredients.find(
        (entry) => entry.displayName === item.displayName
      );

      if (!ingredient || ingredient.unit !== item.unit) {
        throw Object.assign(new Error("This item does not match the ingredient list."), { status: 400 });
      }

      let kitchen = await Kitchen.findOne({ userId: req.userId }).session(session);

      if (!kitchen) {
        kitchen = new Kitchen({ userId: req.userId, items: [] });
      }

      const kitchenItem = kitchen.items.find(
        (entry) => entry.displayName === ingredient.displayName
      );

      if (kitchenItem) {
        kitchenItem.quantity += item.quantity;
      } else {
        kitchen.items.push({
          displayName: ingredient.displayName,
          quantity: item.quantity,
          unit: ingredient.unit,
        });
      }

      await kitchen.save({ session });

      item.deleteOne();
      await list.save({ session });

      response = {
        kitchenItems: kitchen.items,
        shoppingItems: list.items,
      };
    };
    });

    return res.json(response);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Please check the item details." });
    }

    return res.status(500).json({ message: "Could not move the item into your kitchen." });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

export { getShoppingList, addShoppingItem , updateShoppingItem, deleteShoppingItem, receiveShoppingItem};
