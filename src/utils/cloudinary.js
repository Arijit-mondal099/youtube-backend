import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

// Configuration
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Upload image on the cloudinary
const uploadOnCloudinary = async (localFilePath) => {
    try {
        // Could not find local file path
        if (!localFilePath) {
            return null;
        }

        // Upload the file on cloudinary
        const uploadResult = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto",
        });

        // Remove the localy saved temporary file if upload operation successfully!
        fs.unlinkSync(localFilePath);

        return uploadResult;
    } catch (err) {
        // Remove the localy saved temporary file if upload operation got failed!
        fs.unlinkSync(localFilePath);
        return null;
    }
};

export { uploadOnCloudinary, cloudinary };
