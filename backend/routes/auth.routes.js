import express from "express";
import {register, login, logout, getMe, updatePreference} from "../controllers/auth.controllers.js";
import requireAuth from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, getMe);
router.post("/logout", requireAuth, logout);
router.patch("/preference", requireAuth, updatePreference)

export default router;
