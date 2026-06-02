import { Tweet } from "../models/tweet.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/Api_Error.js";
import { ApiResponse } from "../utils/Api_Response.js";
import { asyncHandler } from "../utils/async_handler.js";
import mongoose from "mongoose";

const createTweet = asyncHandler(async (req, res) => {
    const { content } = req.body;

    if ( !content ) {
        throw new ApiError(400, "You have to provided a tweet!");
    }

    const tweet = await Tweet.create({ owner: req?.user?._id, content });

    if ( !tweet ) {
        throw new ApiError(500, "Somthing went wrong tweet haven't created! Plase try agin leater.");
    }

    return res.status(201).json(new ApiResponse(
        201,
        "Your tweet has been created successfully.",
        tweet
    ));
});

const getUserTweets = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    const isUserExist = await User.exists({ _id: userId });

    if ( !isUserExist ) {
        throw new ApiError(404, "User dose not exist! plase try agin leater.")
    }

    // const tweets = await Tweet.find({ owner: userId }).populate("owner", "username fullname avatar coverImage");
    // const totalTweets = await Tweet.find({ owner: userId }).countDocuments();

    const tweets = await Tweet.aggregate([
        {
            $match: { owner: new mongoose.Types.ObjectId(userId) }
        }, 
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "tweetsOwner"
            }
        },
        {
            $unwind: "$tweetsOwner",
        },
        {
            $group: {
                "_id": "owner",
                totalTweets: { $sum: 1 },
                tweets: { $push: {
                    tweetId: "$_id",
                    content: "$content",
                    ownerId: "$tweetsOwner._id",
                    username: "$tweetsOwner.username",
                    fullName: "$tweetsOwner.fullName",
                    avatar: "$tweetsOwner.avatar",
                    coverImage: "$tweetsOwner.coverImage"
                }}
            }
        }, 
        {
            $project: {
                _id: 1,
                content: 1,
                totalTweets: 1,
                tweets: 1
            }
        }
    ]);

    return res.status(200).json(new ApiResponse(
        200,
        `Your tweets has founded successfully.`,
        // { totalTweets, tweets },
        tweets[0]
    ));
});

const updateTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;
    const { content } = req.body;

    if ( !content ) {
        throw new ApiError(400, "You have to provided a new tweet!");
    }

    const tweet = await Tweet.findById(tweetId);

    if ( !tweet ) {
        throw new ApiError(404, "Tweet not found!, plase try agin leater");
    }

    // if tweet owner id and loggedin user id dosen't matched then we are not allow
    if ( !tweet.owner.equals(req?.user?._id) ) {
        throw new ApiError(403, "Access denied: You are not authorized to update this tweet!");
    }

    // upadte the tweet
    const updatedTweet = await Tweet.findByIdAndUpdate(
        tweetId,
        { content },
        { new: true }
    );

    return res.status(200).json(new ApiResponse(
        200,
        "Your tweet has been updated successfully.",
        updatedTweet
    ));
});

const deleteTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;

    const tweet = await Tweet.findById(tweetId);

    if ( !tweet ) {
        throw new ApiError(404, "Tweet not found!, plase try agin leater");
    }

    // if tweet owner id and loggedin user id dosen't matched then we are not allow
    if ( !tweet.owner.equals(req?.user?._id) ) {
        throw new ApiError(403, "Access denied: You are not authorized to delete this tweet!");
    }

    // delete the tweet
    await Tweet.findByIdAndDelete(tweetId);

    return res.status(200).json(new ApiResponse(
        200,
        "Your have tweet deleted successfully.",
        tweet
    ));
});

export { createTweet, getUserTweets, updateTweet, deleteTweet };
