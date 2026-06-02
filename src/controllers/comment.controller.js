import { Comment } from "../models/comment.model.js";
import { Video } from "../models/video.model.js";
import { asyncHandler } from "../utils/async_handler.js";
import { ApiError } from "../utils/Api_Error.js";
import { ApiResponse } from "../utils/Api_Response.js";

// url -> http://localhost:8000/api/v1/comments/:videoId?page=1&limit=2
const getVideoComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { page = 1, limit = 2 } = req.query;

    const video = await Video.findById(videoId);

    if ( !video ) {
        throw new ApiError(404, "Video not found!, plase try agin leater.");
    }

    const videoComments = await Comment.find({ video: videoId })
        .populate("owner", "username avatar coverImage")
        .sort( { createdAt: -1 } ) // assending
        .skip( (page - 1) * limit )
        .limit( Number(limit) );
    
    const totalComments = await Comment.find({ video: videoId }).countDocuments();
    const totalPages = Math.ceil(totalComments / limit);

    return res.status(200).json(new ApiResponse(
        200,
        "Video comments have featched successfully.",
        { totalComments, totalPages, videoComments }
    ));
});

const addComment = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { content } = req.body;

    if ( !content ) {
        throw new ApiError(400, "You have to provided a comment!");
    }

    const video = await Video.findById(videoId);

    if ( !video ) {
        throw new ApiError(404, "Video not found!, plase try agin leater.");
    }

    const comment = await Comment.create({ 
        content, video: videoId, owner: req?.user?._id 
    });

    if ( !comment ) {
        throw new ApiError(500, "Somthing went wrong comment haven't created! Plase try agin leater.")
    }

    return res.status(201).json(new ApiResponse(
        201,
        "Your comment have created successfully.",
        comment
    ));
});

const updateComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const { content } = req.body;

    if ( !content ) {
        throw new ApiError(400, "You have to provided a comment!");
    }

    const comment = await Comment.findById(commentId);

    if ( !comment ) {
        throw new ApiError(404, "Comment not found!, plase try agin leater.");
    }

    // if comment owner and user same then he can update
    if ( !comment.owner.equals(req?.user?._id) ) {
        throw new ApiError(403, "Access denied: You are not authorized to update this comment!");
    }

    const updatedComment = await Comment.findByIdAndUpdate(
        commentId,
        { content },
        { new: true }
    );

    return res.status(200).json(new ApiResponse(
        200,
        "Your comment updated successfully.",
        updatedComment
    ));
});

const deleteComment = asyncHandler(async (req, res) => {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if ( !comment ) {
        throw new ApiError(404, "Comment not found!, plase try agin leater.");
    }

    // if comment owner and user same then he can update
    if ( !comment.owner.equals(req?.user?._id) ) {
        throw new ApiError(403, "Access denied: You are not authorized to delete this comment!");
    }

    await Comment.findByIdAndDelete(commentId);

    return res.status(200).json(new ApiResponse(
        200,
        "Your comment updated successfully.",
        comment
    ));
});

export { getVideoComments, addComment, updateComment, deleteComment };
