import mongoose from "mongoose";

const tweetSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true,
        lowerCase: true,
        trim: true
    }
}, { timestamps: true });

export const Tweet = mongoose.model("Tweet", tweetSchema);
