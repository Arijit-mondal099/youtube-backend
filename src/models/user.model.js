import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

// user schema
const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, "User name is required!"],
            unique: [true, "User name is alredy exist!"],
            lowercase: true,
            trim: true,
            minlength: 4,
            maxlength: 12,
            index: true,
        },
        email: {
            type: String,
            required: [true, "Email id is required!"],
            unique: [true, "Email id is alredy exist!"],
            lowercase: true,
            trim: true,
        },
        fullName: {
            type: String,
            required: [true, "Full name is required!"],
            trim: true,
            minlength: 4,
            maxlength: 28,
            index: true,
        },
        avatar: {
            type: String,
            required: [true, "Avater is required!"],
        },
        coverImage: {
            type: String,
        },
        password: {
            type: String,
            required: [true, "Password is required!"],
            trim: true,
            minlength: 8,
        },
        watchHistory: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Video",
            },
        ],
        refreshToken: {
            type: String,
        },
    },
    { timestamps: true }
);

// before save user hash user password
userSchema.pre("save", async function (next) {
    try {
        // password update nehi hua hai kuch karneki jarurath nehi hai
        if ( !this.isModified("password") ) {
            return next();
        }

        // password hash karbo
        this.password = await bcrypt.hash(this.password, 10);
        return next();
    } catch (err) {
        console.log("Password hashing error:", err.massage);
    }
});

// createing coustone method for user schema to compare password
userSchema.methods.isPasswordCorrect = async function (password) {
    try {
        return await bcrypt.compare(password, this.password);
    } catch (err) {
        console.log("Password compare error:", err.massage);
    }
};

// gen access token
userSchema.methods.generateAccessToken = function () {
    try {
        return jwt.sign(
            {
                _id: this._id,
                email: this.email,
                username: this.username,
                fullName: this.fullName,
            },
            process.env.JWT_ACCESS_TOKEN_SECRET,
            {
                expiresIn: process.env.JWT_ACCESS_TOKEN_EXPIRY,
            }
        );
    } catch (err) {
        console.log("Generate access token error:", err.massage);
    }
};

// gen refresh token
userSchema.methods.generateRefreshToken = function () {
    try {
        return jwt.sign(
            {
                _id: this._id,
            },
            process.env.JWT_REFRESH_TOKEN_SECRET,
            {
                expiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRY,
            }
        );
    } catch (err) {
        console.log("Generate refresh token error:", err.massage);
    }
};

// user model
export const User = mongoose.model("User", userSchema);
