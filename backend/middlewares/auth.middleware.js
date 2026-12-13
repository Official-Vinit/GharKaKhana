import jwt from "jsonwebtoken";
import User from "../models/Users.model.js"

async function requireAuth(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Please log in" });
    }
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user || decoded.tokenVersion !== user.tokenVersion) {
            return res.status(401).json({ message: "Session expired. Please log in again." });
        }
        req.userId = decoded.id;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
}

export default requireAuth;