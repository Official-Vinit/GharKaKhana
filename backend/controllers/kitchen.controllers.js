import Kitchen from "../models/Kitchens.model.js";
import mongoose from "mongoose"
import ingredients from "../data/ingredients.js";

const allowedUnits = ["g", "kg", "ml", "l", "piece", "cup", "tbsp", "tsp"];

function isValidDateOnly(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

async function getKitchen(req, res) {
  try {
    const kitchen = await Kitchen.findOne({ userId: req.userId });
    return res.json({ items: kitchen ? kitchen.items : [] });
  } catch (error) {
    return res.status(500).json({ message: "Could not load your kitchen." });
  }
}

async function addKitchenItem(req, res) {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Please enter valid item details." });
    }

    const { displayName, quantity, useByDate } = req.body;
    const allowedFields = ["displayName", "quantity", "useByDate"];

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

    if (
      useByDate !== undefined &&
      useByDate !== "" &&
      (typeof useByDate !== "string" || !isValidDateOnly(useByDate))
    ) {
      return res.status(400).json({ message: "Use-by date must be a valid YYYY-MM-DD date." });
    }

    const item = {
      displayName: ingredient.displayName,
      quantity,
      unit: ingredient.unit,
    };

    if (useByDate) item.useByDate = useByDate;

    const kitchen = await Kitchen.findOneAndUpdate(
      { userId: req.userId },
      { $push: { items: item } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({ items: kitchen.items });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Please check the item details." });
    }

    return res.status(500).json({ message: "Could not add the kitchen item." });
  }
}

async function updateKitchenItem(req, res) {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Please provide valid item changes." });
    }

    const { itemId } = req.params;

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({ message: "Invalid kitchen item ID." });
    }

    const allowedFields = ["quantity", "useByDate"];
    const fields = Object.keys(req.body);

    if (
      fields.length === 0 ||
      fields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({ message: "Only quantity and use-by date can be changed." });
    }

    const kitchen = await Kitchen.findOne({ userId: req.userId });
    const item = kitchen?.items.id(itemId);

    if (!item) {
      return res.status(404).json({ message: "Kitchen item not found." });
    }

    if (req.body.quantity !== undefined) {
      const quantity = req.body.quantity;

      if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0) {
        return res.status(400).json({ message: "Quantity must be greater than zero." });
      }

      item.quantity = quantity;
    }

    if (req.body.useByDate !== undefined) {
      const useByDate = req.body.useByDate;

      if (useByDate === "") {
        item.useByDate = undefined;
      } else if (typeof useByDate !== "string" || !isValidDateOnly(useByDate)) {
        return res.status(400).json({ message: "Use-by date must be a valid YYYY-MM-DD date." });
      } else {
        item.useByDate = useByDate;
      }
    }

    await kitchen.save();
    return res.json({ items: kitchen.items });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Please check the item details." });
    }

    return res.status(500).json({ message: "Could not update the kitchen item." });
  }
}

async function getUseSoon(req,res){
  try{
    const kitchen = await Kitchen.findOne({userId: req.userId})
    const items = kitchen ? kitchen.items:[]


    const today = new Date().toISOString().slice(0,10)
    const threeDaysAhead = new Date();
    threeDaysAhead.setUTCDate(threeDaysAhead.getUTCDate()+3);
    const lastUSeSoonDate = threeDaysAhead.toISOString().slice(0,10)

    const pastDate = items.filter(
      (item)=>item.useByDate && item.useByDate<today
    )

    const useSoon = items.filter(
      (item)=>
        item.useByDate &&
        item.useByDate >= today &&
        item.useByDate <= lastUSeSoonDate
    )

    return res.json({useSoon, pastDate})
  }catch(error){
    return res.status(500).json({ message: "Could not load use-by reminders." });
  }
}

async function deleteKitchenItem(req, res) {
  try {
    const { itemId } = req.params;

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({ message: "Invalid kitchen item ID." });
    }

    const kitchen = await Kitchen.findOne({ userId: req.userId });
    const item = kitchen?.items.id(itemId);

    if (!item) {
      return res.status(404).json({ message: "Kitchen item not found." });
    }

    item.deleteOne();
    await kitchen.save();

    return res.json({ items: kitchen.items });
  } catch (error) {
    return res.status(500).json({ message: "Could not delete the kitchen item." });
  }
}

export { getKitchen, addKitchenItem, updateKitchenItem, getUseSoon, deleteKitchenItem };