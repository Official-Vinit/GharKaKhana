import jwt from "jsonwebtoken";
import User from "../models/Users.model.js";

async function requireAuth(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Please log in" });
    }
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }

    try {
        const user = await User.findById(decoded.id);

        if (!user || (decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
            return res.status(401).json({ message: "Session expired. Please log in again." });
        }
        req.userId = decoded.id;
        return next();
    } catch (error) {
        return res.status(500).json({ message: "Could not verify your session right now." });
    }
}

export default requireAuth;
