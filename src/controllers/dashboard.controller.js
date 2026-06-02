import { User } from "../models/user.model.js";
import { Video } from "../models/video.model.js";
import { Like } from "../models/like.model.js";
import { Subscription } from "../models/subscription.model.js"
import { asyncHandler } from "../utils/async_handler.js";
import { ApiError } from "../utils/Api_Error.js";
import { ApiResponse } from "../utils/Api_Response.js";
import mongoose from "mongoose";

// Get the channel stats like total video views, total subscribers, total videos, total likes etc.
const getChannelStats = asyncHandler(async (req, res) => {
    const owner = req?.user?._id; // channel owner id

    // check channel exist or not
    const isOwnerExist = await User.findById(owner);
    if ( !isOwnerExist ) {
        throw new ApiError(404, "Oops channel is not found!, Plase try agin later.");
    }

    // aggregate for count total viwes subscribers and likes
    const totalViwes = await Video.aggregate([
        {   // featch all channel videos
            $match: { owner: new mongoose.Types.ObjectId(owner) }
        },
        {   // group by count_total_viwes sum the total viwes and total likes
            $group: {
                _id: "count_total_viwes",
                totalViwes: { $sum: "$viwes" },
            }
        },
        {   // make project
            $project: {
                _id: 0,
                totalViwes: 1,
            }
        }
    ]);

    const totalSubscribers = await Subscription.aggregate([
        {   // featch all channel subscribers
            $match: { channel: new mongoose.Types.ObjectId(owner) }
        },
        {   // count it by group
            $group: { 
                _id: "count_total_subscribers",
                totalSubscribers: { $sum: 1 }
            }
        },
        {   // make project
            $project: {
                _id: 0,
                totalSubscribers: 1
            }
        }
    ]);

    const totalLikes = await Like.aggregate([
        {   // Join the Video collection to get video details (sare find karlo)
            $lookup: {
                from: "videos",              
                localField: "video",          
                foreignField: "_id",         
                as: "videoData"
            }
        },
        {   // Unwind the resulting videoData array
            $unwind: "$videoData" 
        },
        {   // Filter likes where the video owner matches the channel owner (user id se filter karlo)
            $match: {
                "videoData.owner": new mongoose.Types.ObjectId(owner)
            }
        },
        {   // Group and count total likes (group karke like count karlo)
            $group: {
                _id: "count_total_likes",
                totalLikes: { $sum: 1 }
            }
        },
        {   // Project the totalLikes field
            $project: {
                _id: 0,
                totalLikes: 1
            }
        }
    ]);

    const totalVideos = await Video.aggregate([
        {
            $match: { owner: new mongoose.Types.ObjectId(owner) }
        }, 
        {
            $group: {
                _id: "count_total_videos",
                totalVideos: { $sum: 1 }
            }
        },
        {
            $project: {
                totalVideos: 1
            }
        } 
    ]);
    
    const stats = {
        totalViwes: totalViwes[0]?.totalViwes || 0,
        totalLikes: totalLikes[0]?.totalLikes || 0,
        totalSubscribers: totalSubscribers[0]?.totalSubscribers || 0,
        totalVideos: totalVideos[0]?.totalVideos || 0
    };

    return res.status(200).json(new ApiResponse(
        200,
        "Channel stats retrieved successfully.",
        stats
    ));
});

// Get all the videos uploaded by the channel
const getChannelVideos = asyncHandler(async (req, res) => {
    const owner = req?.user?._id;

    // const videos = await Video.find({ owner }).populate("owner", "username avatar coverImage");
    const videos = await Video.aggregate([
        {
            $match: { owner: new mongoose.Types.ObjectId(owner) }
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "videoOwner"
            }
        },
        {
            $unwind: "$videoOwner",
        },
        {
            $group: {
                _id: "videos",
                totalVideos: { $sum: 1 },
                videos: { $push: {
                    videoId: "$_id",
                    videoFile: "$videoFile",
                    thumbnail: "$thumbnail",
                    thumbnail: "$thumbnail",
                    title: "$title",
                    description: "$description",
                    duration: "$duration",
                    viwes: "$viwes",
                    ownerId: "$videoOwner._id",
                    username: "$videoOwner.username",
                    fullName: "$videoOwner.fullName",
                    avatar: "$videoOwner.avatar",
                    coverImage: "$videoOwner.coverImage"
                }}
            }
        },
        {
            $project: {
                totalVideos: 1,
                videos: 1
            }
        }
    ]);

    return res.status(200).json(new ApiResponse(
        200,
        "Channel videos retrieved successfully.",
        videos[0]
    ));
});

export { getChannelStats, getChannelVideos };