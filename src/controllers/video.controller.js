import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/Api_Error.js";
import { ApiResponse } from "../utils/Api_Response.js";
import { asyncHandler } from "../utils/async_handler.js"
import { uploadOnCloudinary, cloudinary } from "../utils/cloudinary.js";
import mongoose from "mongoose";

// http://localhost:8000/api/v1/videos?page=1&limit=10&query=tutorial&sortBy=createdAt&sortType=desc&userId=67e2cd56d88c1361f531181e
const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query;

    // Build the filter object based on query parameters { title: "test", owner: "userId" }
    const filter = {};

    filter.isPublished = true;

    if ( query ) { // aagar search ka query hai toh fir title mai add kardo ( $options: 'i' case-insensitive )
        filter.title = { $regex: query, $options: "i" };
    }

    if ( userId ) { // aagar user ka id hai toh fir owner mai add kardo
        filter.owner = userId;
    }

    // Build the sort object { createdAt: = -1; }
    const sort = {};

    if ( sortBy ) { // Ensure sortType is either 1 (ascending) or -1 (descending)
        sort[sortBy] = sortType === "desc" ? -1 : 1;
    } else {
        sort.createdAt = -1;
    }

    // Execute the query with pagination and sorting
    const videos = await Video.find( filter )
        .sort( sort ) // sort karo based on query
        .skip( (page - 1) * limit ) // skip karo based on page
        .limit( Number(limit) ); // how many data will be show on each page

    const totalVideos = await Video.countDocuments(filter);

    res.status(200).json({
        videos,
        totalVideos,
        currentPage: Number(page),
        totalPages: Math.ceil(totalVideos / limit),
    });
});

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body;

    if ( !title || !description ) {
        throw new ApiError(400, "Video title and description are required!");
    }

    const videoLocalPath = req?.files?.video?.[0]?.path;
    const thumbnailLocalPath = req?.files?.thumbnail?.[0]?.path;

    if ( !videoLocalPath ) {
        throw new ApiError(400, "Video and thumbnail are required!");
    }

    const video = await uploadOnCloudinary(videoLocalPath);
    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath);

    if ( !video ) {
        throw new ApiError(500, "Failed to upload video!, Please try again later.");
    }

    const uploadedVideo = await Video.create({
        videoFile: video?.url,
        cloudinaryVideoPublicId: video?.public_id,
        thumbnail: thumbnail?.url || "",
        cloudinaryThumbnailPublicId: thumbnail?.public_id || "",
        title,
        description,
        duration: video?.duration || 0,
        owner: req.user._id
    });

    return res.status(201).json(new ApiResponse(
        201,
        "Video uploaded successfully!",
        uploadedVideo
    ));
});

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    // Check for video existence
    const isVideoExist = await Video.exists({ _id: videoId });
    if (!isVideoExist) {
        throw new ApiError(404, "Oops video not found!, Plase try agin later.");
    }

    // ---> Increase the video view count and return the updated document
    // const updatedVideo = await Video.findByIdAndUpdate(
    //     videoId,
    //     { $inc: { views: 1 } },
    //     { new: true } // returns the updated document
    // );
    // ---> Populate the owner details if needed
    // await updatedVideo.populate({
    //     path: "owner",
    //     select: "username fullName email avatar coverImage"
    // });

    // Increase the video view count
    await Video.findByIdAndUpdate(
        videoId,
        { $inc: { viwes: 1 } }
    );

    // Aggregate video details including owner info
    const video = await Video.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(videoId)
            },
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
            $unwind: "$videoOwner"
        },
        {
            $project: {
                videoFile: 1,
                thumbnail: 1,
                title: 1,
                description: 1,
                duration: 1,
                viwes: 1,
                isPublished: 1,
                videoOwner: {
                    username: 1,
                    fullName: 1,
                    email: 1,
                    avatar: 1,
                    coverImage: 1,
                }
            }
        }
    ]);

    return res.status(200).json(new ApiResponse(
        200,
        "Video founded successfully!",
        video[0],
    ));
});

const updateVideoDetails = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { title, description } = req.body;

    if ( !title && !description ) {
        throw new ApiError(400, "Title or description is required!");
    }

    const video = await Video.findByIdAndUpdate(
        videoId,
        { title, description },
        { new: true }
    );

    if ( !video ) {
        throw new ApiError(404, "Video not found!");
    }

    return res.status(200).json(new ApiResponse(
        200,
        "Video updated successfully!",
        video
    ));
});

const updateVideoThumbnail = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    const thumbnailLocalPath = req?.file?.path;

    if ( !thumbnailLocalPath ) {
        throw new ApiError(400, "Thumbnail is required!");
    }

    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath);

    if ( !thumbnail?.url ) {
        throw new ApiError(500, "Failed to upload thumbnail!, Please try again later.");
    }

    const video = await Video.findById(videoId);

    if ( !video ) {
        throw new ApiError(404, "Video not found!");
    }

    const cloudinaryThumbnailPublicId = video.cloudinaryThumbnailPublicId;

    try {
        if ( cloudinaryThumbnailPublicId ) {
            await cloudinary.uploader.destroy(cloudinaryThumbnailPublicId, { resource_type: "image" });
        }
    } catch (error) {
        throw new ApiError(500, "Failed to upload thumbnail!, Please try again later.");
    }

    const newVideo = await Video.findOneAndUpdate(
        { _id: videoId },
        { thumbnail: thumbnail?.url, cloudinaryThumbnailPublicId: thumbnail?.public_id },
        { new: true }
    );

    if ( !newVideo ) {
        throw new ApiError(404, "Video not found!");
    }

    return res.status(200).json(new ApiResponse(
        200,
        "Video thumbnail updated successfully!",
        newVideo
    ));
});

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    
    const video = await Video.findById(videoId);

    if ( !video ) {
        throw new ApiError(404, "Video not found!");
    }

    const cloudinaryVideoPublicId = video.cloudinaryVideoPublicId;
    const cloudinaryThumbnailPublicId = video.cloudinaryThumbnailPublicId;

    try {
        if ( cloudinaryVideoPublicId ) {
            await cloudinary.uploader.destroy(cloudinaryVideoPublicId, { resource_type: "video" });
        }

        if ( cloudinaryThumbnailPublicId ) {
            await cloudinary.uploader.destroy(cloudinaryThumbnailPublicId, { resource_type: "image" });
        }
    } catch (error) {
        throw new ApiError(500, "Failed to delete video!, Please try again later.");
    }

    await Video.findByIdAndDelete(videoId);

    return res.status(200).json(new ApiResponse(
        200,
        "Video deleted successfully!",
        video
    ));
});

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    const video = await Video.findById(videoId);

    if ( !video ) {
        throw new ApiError(404, "Video not found!");
    }

    video.isPublished = !video.isPublished;
    await video.save();

    return res.status(200).json(new ApiResponse(
        200,
        `Video has been ${video.isPublished ? 'published' : 'unpublished'} successfully!`,
        video
    ));
});

export { getAllVideos, publishAVideo, getVideoById, updateVideoDetails, updateVideoThumbnail, deleteVideo, togglePublishStatus };
