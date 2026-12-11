import mongoose from "mongoose";

const dietPreferences = [
    "vegetarian",
    "non-vegetarian",
    "eggetarian"
];


const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 50
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: [/.+\@.+\..+/, "Please fill a valid email address"]
    },
    dietPreference: {
        type: String,
        enum: dietPreferences,
        default: "non-vegetarian"
    },
    passwordHash: {
        type: String,
        required: true,
        select: false
    }
});


const User = mongoose.model("User", userSchema);