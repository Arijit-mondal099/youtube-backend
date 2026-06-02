import { asyncHandler } from "../utils/async_handler.js";
import { ApiError } from "../utils/Api_Error.js";
import { ApiResponse } from "../utils/Api_Response.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { generateAccessAndRefreshToken } from "../utils/genToken.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const registerUser = asyncHandler(async (req, res) => {
    // fatch all data from body
    const { fullName, username, email, password } = req.body;

    // validation if any fields are empty then return an error
    if ( [fullName, username, email, password].some((field) => field?.trim() === "") ) {
        throw new ApiError(400, "All fields are required!");
    }

    // fatch user from db and check user alredy exist or not
    const existedUser = await User.findOne({
        $or: [{ email }, { username }],
    });

    if ( existedUser ) {
        throw new ApiError(409, "User with email or password alredy exist!");
    }

    // handle images
    const avatarLocalPath = req.files?.avatar?.[0]?.path;
    const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

    if ( !avatarLocalPath ) {
        throw new ApiError(400, "Avatar is required!");
    }

    // upload on cloudinary
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    if ( !avatar ) {
        throw new ApiError(400, "Avatar is required! cloudinary");
    }

    // create user on db
    const user = await User.create({
        fullName,
        username: username.toLowerCase(),
        email,
        password,
        avatar: avatar.url,
        coverImage: coverImage?.url || "", // aagar coverImage null aaya toh "" kardo
    });

    // check is user created
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );

    if ( !createdUser ) {
        throw new ApiError(400, "Somthing went wrong while registring user!");
    }

    return res.status(201).json(
        new ApiResponse(200, "User registered successfully", createdUser)
    );
});

const loginUser = asyncHandler(async (req, res) => {
    // fatch username or email and password from body
    const { username, email, password } = req.body;

    if ( !username && !email ) {
        throw new ApiError(400, "User name or email is required!!");
    }

    // fatch user on the db and if user not exist then throw an error
    const user = await User.findOne({
        $or: [{ username }, { email }]
    });

    if ( !user ) {
        throw new ApiError(404, "Invalid user credentials!!");
    }
    
    // if user exist then compare has password with user entered password and if dont match then throw an error
    const isValidPassword = await user.isPasswordCorrect(password);

    if ( !isValidPassword ) {
        throw new ApiError(401, "Invalid user credentials!!");
    }

    // if match then create access and refrece token
    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

    // optional step
    const loggedinUser = await User.findById(user._id).select("-password -refreshToken");

    // send cookies
    const cookieOptions = {
        httpOnly: true,
        secure: true
    }

    return res.status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(new ApiResponse(
            200,
            "User loggedin successfully",
            {
                user: loggedinUser,
                accessToken,
                refreshToken
            }
        ));
});

const logoutUser = asyncHandler(async (req, res) => {
    // find user and delete refresh token
    await User.findByIdAndUpdate(
        req?.user?._id,
        { $set: { refreshToken: "" } },
        { new: true }
    )

    const cookieOptions = {
        httpOnly: true,
        secure: true
    }

    // and also clear tokens from cookies
    return res.status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(new ApiResponse(200, "User logged out succfully"));
});

const refereshAccessToken = asyncHandler(async (req, res) => {
    try {
        // get refresh token from cookie or body
        const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    
        if ( !incomingRefreshToken ) {
            throw new ApiError(401, "Access denied: Unauthorized requist!!");
        }
    
        const decodeToken = jwt.verify(incomingRefreshToken, process.env.JWT_REFRESH_TOKEN_SECRET);
        const user = await User.findById(decodeToken?._id);
    
        if ( !user ) {
            throw new ApiError(401, "Access denied: Invalid token or expired!!");
        }
    
        if ( incomingRefreshToken !== user?.refreshToken ) {
            throw new ApiError(401, "Access denied: Invalid token or expired!!");
        }
    
        const cookieOptions = {
            httpOnly: true,
            secure: true
        }
        
        const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user?._id);
    
        return res.status(200)
            .cookie("accessToken", accessToken, cookieOptions)
            .cookie("refreshToken", refreshToken, cookieOptions)
            .json(new ApiResponse(
                200, 
                "Access token created successfuly.", 
                { accessToken, refreshToken}
            ));
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid token!!");
    }
});

const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(new ApiResponse(
        200, 
        "Current user data", 
        req?.user
    ));
});

const changeUserPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if ( newPassword !== confirmPassword ) {
        throw new ApiError(401, "Invalid password! Plase try agin.");
    }

    const user = await User.findById(req?.user?._id);

    if ( !user ) {
        throw new ApiError(401, "Something went wrong! Plase try agin.");
    }

    const isValidOldPassword = await user.isPasswordCorrect(oldPassword);

    if ( !isValidOldPassword ) {
        throw new ApiError(401, "Invalid password! Plase try agin.");
    }

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json(new ApiResponse(
        200,
        "Password changed successfully."
    ));
});

const updateAccountDetails = asyncHandler(async (req, res) => {
    const { email, fullName } = req.body; // !alwas update files or text on deffrent end points

    if ( !email && !fullName ) {
        throw new ApiError(400, "All fileds are required!!");
    }

    const user = await User.findByIdAndUpdate(
        req?.user?._id,
        { $set: { email, fullName } },
        { new: true }
    ).select("-password -refreshToken");

    return res.status(200).json(new ApiResponse(
        200,
        "Account details updated successfully.",
        user
    ));
});

const updateAccountAvatar = asyncHandler(async (req, res) => {
    // fetch local path of image
    const avatarLocalPath = req?.file?.path;

    if ( !avatarLocalPath ) {
        throw new ApiError(400, "Avatar image is required!");
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath);

    if ( !avatar?.url ) {
        throw new ApiError(400, "Avatar image is required! cloudinary");
    }

    const user = await User.findByIdAndUpdate(
        req?.user?._id,
        { $set: { avatar: avatar?.url } },
        { new: true }
    ).select("-password -refreshToken");

    return res.status(200).json(new ApiResponse(
        200,
        "User avater upadeted successfully.",
        user
    ));
});

const updateAccountCoverImage = asyncHandler(async (req, res) => {
    // fetch local path of image
    const coverImageLocalPath = req?.file?.path;

    if ( !coverImageLocalPath ) {
        throw new ApiError(400, "Cover image is required!");
    }

    const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    if ( !coverImage?.url ) {
        throw new ApiError(400, "Cover image is required! cloudinary");
    }

    const user = await User.findByIdAndUpdate(
        req?.user?._id,
        { $set: { coverImage: coverImage?.url } },
        { new: true }
    ).select("-password -refreshToken");

    return res.status(200).json(new ApiResponse(
        200,
        "User cover image upadeted successfully.",
        user
    ));
});

const getUserChannelProfile = asyncHandler(async (req, res) => {
    const { username } = req.params;

    if ( !username?.trim() ) {
        throw new ApiError(400, "Username is not provided!");
    }

    // aggregate pipeline
    const userChannel = await User.aggregate([
        {   // stage 1: match baseed on username
            $match: { 
                username: username?.toLowerCase() 
            }
        },
        {   // stage 2: lookup for subscribers
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foreignField: "channel",
                as: "subscribers"
            }
        },
        {   // stage 3: lookup for subscribed channels
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foreignField: "subscriber",
                as: "subscribedChannels"
            }
        },
        {   // stage 4: Create new fields
            $addFields: {
                totalSubscribers: { $size: "$subscribers" },
                totalSubscribedChannels: { $size: "$subscribedChannels" },
                isSubcribed: {
                    $cond: {
                        if: { // check karo ki subscribers ki under user ka id hai ya nahi
                            $in: [ req?.user?._id, "$subscribers.subscriber" ]
                        },
                        then: true,
                        else: false
                    }
                }
            }
        },
        {   // stage 5: make it a clear doc
            $project: {
                fullName: 1,
                username: 1,
                email: 1,
                avatar: 1,
                coverImage: 1,
                totalSubscribers: 1,
                totalSubscribedChannels: 1,
                isSubcribed: 1
            }
        },
    ]);

    if ( !userChannel?.length ) {
        throw new ApiError(404, "Channel dose not exist!");
    }

    return res.status(200).json(
        new ApiResponse(200, "Channel has founded", userChannel[0])
    );
});

const getUserWatchHistory = asyncHandler(async (req, res) => {
    const userWatchHistory = await User.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req?.user?._id)
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory",
                //  nested lookup
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "videoOwner",
                            // sub pipeline
                            pipeline: [
                                {
                                    $project: {
                                        username: 1,
                                        fullName: 1,
                                        avatar: 1,
                                        coverImage: 1
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $addFields: {
                            owner: { $first: "$videoOwner" }
                        }
                    }
                ]
            }
        },
    ]);

    if ( !userWatchHistory?.length ) {
        throw new ApiError(404, "Watch history not found!");
    }

    return res.status(200).json(new ApiResponse(
        200, 
        "User watch history get successfully", 
        userWatchHistory[0]?.watchHistory
    ));
});

export { registerUser, loginUser, logoutUser, refereshAccessToken, changeUserPassword, getCurrentUser, updateAccountDetails, updateAccountAvatar, updateAccountCoverImage, getUserChannelProfile, getUserWatchHistory };
