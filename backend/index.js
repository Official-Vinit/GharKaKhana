import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js"
import kitchenRouter from "./routes/kitchen.routes.js"
import ingredientRouter from "./routes/ingredients.routes.js"
import shoppingRouter from "./routes/shopping.routes.js";
import recipeRouter from "./routes/recipes.routes.js";
const app = express();
const frontendOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

// Render terminates HTTPS at its load balancer and forwards the original client IP.
app.set("trust proxy", 1);

app.use(
    cors({
        origin: frontendOrigin,
        credentials: true
    })
);
app.use(cookieParser());
app.use(express.json({ limit: "10kb" }));
app.use("/api/auth",authRouter)
app.use("/api/kitchen",kitchenRouter)
app.use("/api/ingredients",ingredientRouter)
app.use("/api/shopping", shoppingRouter);
app.use("/api/recipes", recipeRouter);

if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = "development";
}
async function startServer() {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: process.env.MONGODB_DB || "GharKaKhana",
        });
        console.log("Connected to MongoDB");


        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        process.exit(1);
    }
}

startServer();
