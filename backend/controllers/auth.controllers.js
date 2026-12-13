import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/Users.model.js";

async function register(req, res) {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Please enter valid details." });
    }

    const { name, email, password, dietPreference } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof dietPreference !== "string"
    ) {
      return res.status(400).json({ message: "Please enter valid details." });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const preferences = ["vegetarian", "eggetarian", "non-vegetarian"];

    if (!cleanName || cleanName.length > 80 || !cleanEmail || !password) {
      return res.status(400).json({ message: "Please check your details." });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: "Please enter a valid email." });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({ message: "Password must be 72 bytes or fewer." });
    }

    if (!preferences.includes(dietPreference)) {
      return res.status(400).json({ message: "Please choose a valid food preference." });
    }

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(409).json({ message: "That email is already registered." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      dietPreference,
    });

    const token = jwt.sign({ id: user._id, tokenVersion: user.tokenVersion }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        dietPreference: user.dietPreference,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "That email is already registered." });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Please check your details." });
    }

    return res.status(500).json({ message: "Could not register right now." });
  }
}

async function login(req, res) {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Please enter your email and password." });
    }

    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Please enter your email and password." });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return res.status(400).json({ message: "Please enter your email and password." });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({ message: "Password must be 72 bytes or fewer." });
    }

    const user = await User.findOne({ email: cleanEmail });
    const passwordMatches = user
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

    if (!passwordMatches) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    const token = jwt.sign({ id: user._id, tokenVersion: user.tokenVersion }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        dietPreference: user.dietPreference,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not log in right now." });
  }
}
async function logout(req, res) {
  try {
    await User.updateOne({ _id: req.userId }, { $inc: { tokenVersion: 1 } });
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    });
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Could not log out right now." });
  }
}

async function getMe(req,res){
  try{
    const user = await User.findById(req.userId).select("-passwordHash -tokenVersion");
    if(!user){
      return res.status(404).json({message: "User not found"});
    }
    return res.json({user});
  }catch(error){
    return res.status(500).json({message: "Internal server error."})
  }
}

async function updatePreference(req, res) {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Please choose a valid food preference." });
    }

    const fields = Object.keys(req.body);

    if (fields.length !== 1 || fields[0] !== "dietPreference") {
      return res.status(400).json({ message: "Please choose a valid food preference." });
    }

    const { dietPreference } = req.body;
    const preferences = ["vegetarian", "eggetarian", "non-vegetarian"];

    if (typeof dietPreference !== "string" || !preferences.includes(dietPreference)) {
      return res.status(400).json({ message: "Please choose a valid food preference." });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { dietPreference },
      { new: true, runValidators: true }
    ).select("-passwordHash -tokenVersion");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: "Could not update your preference." });
  }
}
export { register, login, logout, getMe, updatePreference };
