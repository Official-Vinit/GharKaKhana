import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    passwordHash: {
        type: String,
        required: true,
        minlength: 8,
    },
    dietPreference: {
        type: String,
        required: true,
        enum: ["vegetarian", "non-vegetarian", "eggetarian"],
        default: "non-vegetarian"
    },
    tokenVersion: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true
});

export default mongoose.model("User", userSchema);