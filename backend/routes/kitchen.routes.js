import express from "express";
import requireAuth from "../middlewares/auth.middleware.js";
import {
  getKitchen,
  addKitchenItem,
  deleteKitchenItem,
  getUseSoon,
  updateKitchenItem,
} from "../controllers/kitchen.controllers.js";

const router = express.Router();

router.get("/", requireAuth, getKitchen);
router.post("/items", requireAuth, addKitchenItem);
router.patch("/items/:itemId", requireAuth, updateKitchenItem);
router.delete("/items/:itemId", requireAuth, deleteKitchenItem);
router.get("/use-soon", requireAuth, getUseSoon);

export default router;