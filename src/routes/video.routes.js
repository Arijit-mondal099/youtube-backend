import { Router } from "express";
import { getAllVideos, getVideoById, publishAVideo, updateVideoDetails, updateVideoThumbnail, deleteVideo, togglePublishStatus } from "../controllers/video.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { authVerify } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(authVerify); // Apply auth middleware to all routes in this file


router.route("/").get(getAllVideos);

router.route("/publish-video")
    .post(
        upload.fields([
            { name: "video", maxCount: 1 },
            { name: "thumbnail", maxCount: 1 }
        ]),
        publishAVideo
    );

router.route("/:videoId")
    .patch(getVideoById)
    .delete(deleteVideo);

router.route("/update-details/:videoId").patch(updateVideoDetails)
router.route("/update-thumbnail/:videoId").patch(upload.single("thumbnail"), updateVideoThumbnail)

router.route("/toggle/:videoId").patch(togglePublishStatus);

export default router;
