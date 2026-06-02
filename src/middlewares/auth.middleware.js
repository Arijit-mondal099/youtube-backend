import { User } from "../models/user.model.js";
import { ApiError } from "../utils/Api_Error.js";
import { asyncHandler } from "../utils/async_handler.js";
import jwt from "jsonwebtoken";

export const authVerify = asyncHandler(async (req, res, next) => {
    try {
        // headel both from cookie || Authorization Bearer <token>
        const token = req.cookies?.accessToken || req.headers["authorization"]?.replace("Bearer ", "");
    
        if ( !token ) {
            throw new ApiError(401, "Unauthorized request!!");
        }
    
        // token ko decode karlo
        const decodedToken = jwt.verify(token, process.env.JWT_ACCESS_TOKEN_SECRET);
    
        // found user by decoded value
        const user = await User.findById(decodedToken._id).select("-password -refreshToken");
    
        if ( !user ) {
            throw new ApiError(401, "Invalid access token!!");
        }
        
        // save user into the req object
        req.user = user;
        return next();
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid access token!!");
    }
});