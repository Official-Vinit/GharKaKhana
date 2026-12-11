import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/Users.model.js";

async function register(req, res) {
    try{
        const {name, email, password, dietPreference} = req.body;

        if(!name || !email || !password || !dietPreference){
            return res.status(400).json({message: "All fields are required"});
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: "Please enter a valid email." });
        }

        if (password.length < 6) {
          return res.status(400).json({ message: "Password must be at least 6 characters."});
        }

        const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email: email.trim().toLowerCase(),
            passwordHash: hashedPassword,
            dietPreference
        });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        return res.status(201).json({
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            dietPreference: user.dietPreference
          }
        })
    }catch(error){
      if(error.code===11000){
        return res.status(400).json({message: "Email already exists."});
      }
      if(error.name === "ValidationError"){
        return res.status(400).json({message: "Please check your details."})
      }
      return res.status(500).json({message: "Internal server error."})
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;
        const cleanEmail = email.trim().toLowerCase();

        if(!cleanEmail || !password){
            return res.status(400).json({message: "Email and password are required"});
        }

        const user = await User.findOne({ email: cleanEmail })

        if(!user){
          return res.status(400).json({message: "Invalid email or password"});
        }

        const passwordMatch = await bcrypt.compare(password, user.passwordHash);
        if(!passwordMatch){
          return res.status(400).json({message: "Invalid email or password"});
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        return res.status(200).json({
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            dietPreference: user.dietPreference
          }
        })
    } catch (error) {
        return res.status(500).json({message: "Internal server error."})
    }
}
function logout(req, res) {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    });
    return res.status(200).json({ message: "Logged out successfully" });
}

async function getMe(req,res){
  try{
    const user = await User.findById(req.userId).select("-passwordHash");
    if(!user){
      return res.status(404).json({message: "User not found"});
    }
    return res.json({user});
  }catch(error){
    return res.status(500).json({message: "Internal server error."})
  }
}

async function updatePreference(req, res) {
  try{
    const { dietPreference } = req.body;
    if(!dietPreference){
      return res.status(400).json({message: "Diet preference is required"});
    }
    if(!["vegetarian", "non-vegetarian", "eggetarian"].includes(dietPreference)){
      return res.status(400).json({message: "Invalid diet preference"});
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      {dietPreference},
      {new: true, runValidators: true}
    ).select("-passwordHash");

    if(!user){
      return res.status(404).json({message:"User not found"})
    }
  }catch(error){
    return res.status(500).json({message:"Could not update your preference"})
  }
}
export { register, login, logout, getMe, updatePreference };