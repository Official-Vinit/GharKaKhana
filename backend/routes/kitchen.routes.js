import express from "express"
import requireAuth from "../middlewares/auth.middleware.js"
import { getKitchen, addKitchenItem, deleteKitchenItem, getUseSoon, updateKitchenItem} from "../controllers/kitchen.controllers"

const router = express.Router();

router.get("/",requireAuth, getKitchen)
router.post("/items", requireAuth, addKitchenItem)
router.delete("/items:id", requireAuth, deleteKitchenItem)
router.put("items/:id", requireAuth, updateKitchenItem)
router.get("/use-soon", requireAuth, getUseSoon)

export default router;