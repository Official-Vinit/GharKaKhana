import express from "express"
import requireAuth from "../middlewares/auth.middleware.js"
import { getKitchen, addKitchenItem } from "../controllers/kitchen.controllers"

const router = express.Router();

router.get("/",requireAuth, getKitchen)
router.post("/items", requireAuth, addKitchenItem)

export default router;