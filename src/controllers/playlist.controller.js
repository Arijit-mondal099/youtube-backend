import { Playlist } from "../models/playlist.model.js";
import { User } from "../models/user.model.js";
import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/Api_Error.js";
import { ApiResponse } from "../utils/Api_Response.js";
import { asyncHandler } from "../utils/async_handler.js";

const createPlaylist = asyncHandler(async (req, res) => {
    const { name, description } = req.body;
    const owner = req?.user?._id;

    if ( !owner ) { // check user is come or not
        throw new ApiError(404, "User not foud!, Plase try to login.");
    }

    // create playlist
    const playlist = await Playlist.create({ name, description, owner });

    if ( !playlist ) { // if playlist is'nt exist then do it
        throw new ApiError(500, "Playlist has not created!, Plase try agin later.");
    }

    return res.status(201).json(new ApiResponse(
        201, 
        "Playlist has created successfully.", 
        playlist
    ));
});

const getUserPlaylists = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    // check for user exist or not
    const user = await User.findById(userId);
    if ( !user ) {
        throw new ApiError(404, "User not foud!, Plase try agin later.");
    }

    const playlists = await Playlist.find({ owner: userId });

    return res.status(200).json(new ApiResponse(
        200, 
        "Playlists retrives successfully.", 
        playlists
    ));
});

const getPlaylistById = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;

    // check playlist exist or not 
    const playlist = await Playlist.findById(playlistId);
    if ( !playlist ) {
        throw new ApiError(404, "Playlist has not founded!, Plase try agin later.");
    }

    return res.status(200).json(new ApiResponse(
        200, 
        "Playlist retrives successfully.", 
        playlist
    ));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params;

    // check for playlist exist or not
    const playlist = await Playlist.findById(playlistId);
    if ( !playlist ) {
        throw new ApiError(404, "Playlist has not founded!, Plase try agin later.");
    }

    // Check if video already exists in the playlist
    const exists = playlist?.videos?.some(id => id.toString() === videoId);
    if ( exists ) {
        throw new ApiError(400, "Video already exists in the playlist!, Plase try another one.");
    }

    // check for video exist or not
    const video = await Video.findById(videoId);
    if ( !video ) {
        throw new ApiError(404, "Video has not founded!, Plase try agin later.");
    }

    // push video into the playlist
    const updatedPlaylist = await Playlist.findByIdAndUpdate(
        playlistId,
        { $push: { videos: video._id } },
        { new: true }
    );

    return res.status(200).json(new ApiResponse(
        200, 
        "Video added into the playlis successfully.",
        updatedPlaylist
    ));
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const { playlistId, videoId } = req.params
    
    // check for playlist exist or not
    const playlist = await Playlist.findById(playlistId);
    if ( !playlist ) {
        throw new ApiError(404, "Playlist has not founded!, Plase try agin later.");
    }

    // check for video exist or not
    const video = await Video.findById(videoId);
    if ( !video ) {
        throw new ApiError(404, "Video has not founded!, Plase try agin later.");
    }

    // remove video from playlist
    const updatedPlaylist = await Playlist.findByIdAndUpdate(
        playlistId,
        { $pull: { videos: video._id } }, // $pull operator will remove the specified video ID from the videos array field of the playlist document.
        { new: true }
    );

    return res.status(200).json(new ApiResponse(
        200, 
        "Video removed from the Playlis successfully.", 
        updatedPlaylist
    ));
});

const deletePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;

    // check for playlist exist or not
    const playlist = await Playlist.findById(playlistId);
    if ( !playlist ) {
        throw new ApiError(404, "Playlist has not founded!, Plase try agin later.");
    }

    const deletedPlaylist = await Playlist.findByIdAndDelete(playlistId);

    return res.status(200).json(new ApiResponse(
        200, 
        "Playlist deleted successfully.", 
        deletedPlaylist
    ));
});

const updatePlaylist = asyncHandler(async (req, res) => {
    const { playlistId } = req.params;
    const { name, description } = req.body;
    
    // check for playlist exist or not
    const playlist = await Playlist.findById(playlistId);
    if ( !playlist ) {
        throw new ApiError(404, "Playlist has not founded!, Plase try agin later.");
    }

    // if all data will not come then do it
    if ( !name && !description ) {
        throw new ApiError(400, "Name or description is required!");
    }

    const updatedPlaylist = await Playlist.findByIdAndUpdate(
        playlistId,
        { name, description },
        { new: true }
    );

    return res.status(200).json(new ApiResponse(
        200, 
        "Playlist updated successfully.", 
        updatedPlaylist
    ));
});

export { createPlaylist, getUserPlaylists, getPlaylistById, addVideoToPlaylist, removeVideoFromPlaylist, deletePlaylist, updatePlaylist };
