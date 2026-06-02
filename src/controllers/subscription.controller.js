import { Subscription } from "../models/subscription.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/Api_Error.js";
import { ApiResponse } from "../utils/Api_Response.js";
import { asyncHandler } from "../utils/async_handler.js"
import mongoose from "mongoose";

const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    
    const subscriber = req?.user?._id;
    const channel = channelId;

    const isSubscribed = await Subscription.findOne({ subscriber, channel });
    
    // if user has not subscribed then create new subscribe
    if ( !isSubscribed ) {
        const newSubscriber = await Subscription.create({ subscriber, channel });
        return res.status(201).json(new ApiResponse(201, "A new subscription has been created", newSubscriber));
    }

    // if user has subscribed the delete subscribe 
    await Subscription.findOneAndDelete({ subscriber, channel });
    
    return res.status(200).json(new ApiResponse(
        200, 
        "Subscription has been removed", 
        isSubscribed
    ));
});

// controller to return subscriber list of a channel
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    const channel = channelId;

    // check for is channel exist or not
    const isChannelExist = await Subscription.exists({ channel });

    if ( !isChannelExist ) {
        throw new ApiError(404, "Channel is not founded!");
    }

    // featch all channel subscribers and count of subscribers

    // const subscribers = await Subscription.find({ channel }).populate("subscriber", "username");
    // const subscriberCount = await Subscription.find({ channel }).countDocuments();

    const subscribers = await Subscription.aggregate([
        {
            $match: { channel: new mongoose.Types.ObjectId(channel) }
        },
        {
            $lookup: {
                from: "users", // lookup karo users se
                localField: "subscriber", // local ke subscriber fild ke sath match karo 
                foreignField: "_id", // foreignField id ke sath
                as: "subscribers", // data store karo channelSubscribers variabel ke under
            }
        },
        {
            $unwind: "$subscribers" // Flatten the array from $lookup
        },
        {
            $group: {
                "_id": "$channel", // channel ke base se group kardo
                totalSubscribers: { $sum: 1 }, // Count the number of documents in each group
                subscribers: { $push: {
                    _id: "$subscribers._id",
                    username: "$subscribers.username",
                    fullName: "$subscribers.fullName",
                    email: "$subscribers.email",
                    avatar: "$subscribers.avatar",
                    coverImage: "$subscribers.coverImage",
                }}
            }
        },
        {
            $project: {
                _id: 0,
                channel: "$_id",
                totalSubscribers: 1,
                subscribers: 1
            }
        }
    ]);

    return res.status(200).json(new ApiResponse(
        200, 
        "Channel all subscribers have been featched.", 
        subscribers
    ));
});

// controller to return channel list to which user has subscribed
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params;
    const subscriber = subscriberId;

    // check for is user exist or not
    const isSubscriberExist = await User.exists({ _id: subscriber });

    if ( !isSubscriberExist ) {
        throw new ApiError(404, "User is not founded!");
    }

    // featch all user subscribed channles and count of channels

    // const channels = await Subscription.find({ subscriber }).populate("channel", "username");
    // const channelCount = await Subscription.find({ subscriber }).countDocuments();

    const channels = await Subscription.aggregate([
        {
            $match: { subscriber: new mongoose.Types.ObjectId(subscriber) }
        },
        {
            $lookup: {
                from: "users",
                localField: "channel",
                foreignField: "_id",
                as: "channels"
            }
        },
        {
            $unwind: "$channels"
        },
        {
            $group: {
                _id: "$subscriber",
                totalSubscribedChannels: { $sum: 1 },
                subscribedChannels: { $push: {
                    _id: "$channels._id",
                    username: "$channels.username",
                    fullName: "$channels.fullName",
                    email: "$channels.email",
                    avatar: "$channels.avatar",
                    coverImage: "$channels.coverImage",
                }}
            }
        },
        {
            $project: {
                _id: 0,
                subscriber: "$_id",
                totalSubscribedChannels: 1,
                subscribedChannels: 1
            }
        }
    ]);

    return res.status(200).json(new ApiResponse(
        200, 
        "User subscribed channels have been fetched.", 
        channels
    ));
});

export { toggleSubscription, getSubscribedChannels, getUserChannelSubscribers };
