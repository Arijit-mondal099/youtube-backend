import mongoose from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

// video schema
const videoSchema = new mongoose.Schema({
    videoFile: {
        type: String,
        required: [true, "Video is required!"],
    },
    cloudinaryVideoPublicId: {
        type: String,
        required: [true, "Cloudinary public ID is required!"],
        unique: true,
        trim: true,
    },
    thumbnail: {
        type: String,
        required: [true, "Thumbnail is required!"],
    },
    cloudinaryThumbnailPublicId: {
        type: String,
        required: [true, "Cloudinary public ID is required!"],
        unique: true,
        trim: true,
    },
    title: {
        type: String,
        required: [true, "Title is required!"],
        trim: true,
    },
    description: {
        type: String,
        required: [true, "Description is required!"],
        trim: true,
    },
    duration: {
        type: Number,
        required: true,
    },
    viwes: {
        type: Number,
        default: 0
    },
    isPublished: {
        type: Boolean,
        default: true,
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
}, { timestamps: true });

// add aggregatetion plugin into the video schema
videoSchema.plugin(mongooseAggregatePaginate);

// video model
export const Video = mongoose.model("Video", videoSchema);