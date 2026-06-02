import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
    {
        // subscriber id both are user
        subscriber: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        // channel id both are user
        channel: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    },
    { timestamps: true }
);

export const Subscription = mongoose.model("Subscription", subscriptionSchema);
