import express from "express";
import requireAuth from "../middlewares/auth.middleware.js";
import {
    getShoppingList,
    addShoppingItem,
    updateShoppingItem,
    deleteShoppingItem,
    receiveShoppingItem
} from "../controllers/shopping.controllers.js";

const router = express.Router();

router.get("/", requireAuth, getShoppingList);
router.post("/items", requireAuth, addShoppingItem);
router.patch("/items/:itemId", requireAuth, updateShoppingItem);
router.delete("/items/:itemId", requireAuth, deleteShoppingItem);
router.post("/items/:itemId/received", requireAuth, receiveShoppingItem);

export default router;