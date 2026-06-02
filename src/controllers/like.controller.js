import { Like } from "../models/like.model.js";
import { Video } from "../models/video.model.js";
import { Comment } from "../models/comment.model.js";
import { Tweet } from "../models/tweet.model.js";
import { ApiError } from "../utils/Api_Error.js";
import { ApiResponse } from "../utils/Api_Response.js";
import { asyncHandler } from "../utils/async_handler.js";

const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    // Check if video exists
    const isVideoExist = await Video.findById(videoId);
    if ( !isVideoExist ) {
        throw new ApiError(404, "Video not found! Please try again later.");
    }

    const video = videoId;
    const likedBy = req?.user?._id;

    const isLiked = await Like.findOne({ video, likedBy });

    // If the user hasn't liked the video, create a new like
    if ( !isLiked ) {
        const newLike = await Like.create({ video, likedBy });
        return res.status(201).json(new ApiResponse(201, "A new user has liked on video.", newLike));
    }

    // If the user has already liked the video, remove the like
    const deletedLike = await Like.findOneAndDelete({ video, likedBy });

    return res.status(200).json(new ApiResponse(200, "A user has removed like from video.", deletedLike));
});

const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    const isCommentExist = await Comment.findById(commentId);
    if ( !isCommentExist ) {
        throw new ApiError(404, "Comment is not found!, Plase try agin later.")
    }

    const comment = commentId;
    const likedBy = req?.user?._id;

    const isLiked = await Like.findOne({ comment, likedBy });
    if ( !isLiked ) {
        const newLike = await Like.create({ comment, likedBy });
        return res.status(201).json(new ApiResponse(201, "A new user has liked on comment", newLike));
    }

    const deletedLike = await Like.findOneAndDelete({ comment, likedBy });

    return res.status(200).json(new ApiResponse(200, "A user has removed like from comment.", deletedLike));
});

const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;

    const isTweetExist = await Tweet.findById(tweetId);
    if ( !isTweetExist ) {
        throw new ApiError(404, "Tweet is not found!, Plase try agin later.")
    }

    const tweet = tweetId;
    const likedBy = req?.user?._id;

    const isLiked = await Like.findOne({ tweet, likedBy });

    if ( !isLiked ) {
        const newLike = await Like.create({ tweet, likedBy });
        return res.status(201).json(new ApiResponse(201, "A new user has liked on tweet", newLike));
    }

    const deletedLike = await Like.findOneAndDelete({ tweet, likedBy });

    return res.status(200).json(new ApiResponse(200, "A user has removed like from tweet.", deletedLike));
});

const getLikedVideos = asyncHandler(async (req, res) => {
    const likedBy = req?.user?._id;

    // Query for likes where a video is present (ignoring likes for comments or tweets)
    const likedVideos = await Like.find({
        likedBy,
        video: { $ne: null } // not equel to null
    }).populate("video", "_id videoFile title");

    // Optionally, you can filter out any likes where the video is missing (in case of deletions)
    const validLikedVideos = likedVideos.filter(like => like.video);

    return res.status(200).json(new ApiResponse(
        200, 
        "All liked videos have featched successfully.", 
        validLikedVideos
    ));
});

const getTotalLikeOfAVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    const video = await Video.findById(videoId);
    if ( !video ) {
        throw new ApiError(404, "Video not found! Please try again later.");
    }

    const totalLikes = await Like.find({ video: videoId }).countDocuments();

    return res.status(200).json(new ApiResponse(200, "All likes retrives successfully.", totalLikes));
});

const getTotalLikeOfAComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);
    if ( !comment ) {
        throw new ApiError(404, "Comment not found! Please try again later.");
    }

    const totalLikes = await Like.find({ comment: commentId }).countDocuments();

    return res.status(200).json(new ApiResponse(200, "All likes retrives successfully.", totalLikes));
});

const getTotalLikeOfATweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;

    const tweet = await Tweet.findById(tweetId);
    if ( !tweet ) {
        throw new ApiError(404, "Tweet not found! Please try again later.");
    }

    const totalLikes = await Like.find({ tweet: tweetId }).countDocuments();

    return res.status(200).json(new ApiResponse(200, "All likes retrives successfully.", totalLikes));
});

export { toggleVideoLike, toggleCommentLike, toggleTweetLike, getLikedVideos, getTotalLikeOfAVideo, getTotalLikeOfAComment, getTotalLikeOfATweet };
