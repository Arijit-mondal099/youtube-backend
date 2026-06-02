import { User } from "../models/user.model.js";

// method to gen access and refresh token
const generateAccessAndRefreshToken = async (userId) => {
    try {
        // fetch user from db
        const user = await User.findById(userId);

        // create access and referesh token
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        // save refresh token on db
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false }); // donot check validations

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Somthing went wrong while creating access and refresh token!!");
    }
}

export { generateAccessAndRefreshToken };