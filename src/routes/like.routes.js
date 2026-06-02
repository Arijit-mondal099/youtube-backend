import { Router } from "express";
import { toggleVideoLike, toggleCommentLike, toggleTweetLike, getLikedVideos, getTotalLikeOfAVideo, getTotalLikeOfAComment, getTotalLikeOfATweet } from "../controllers/like.controller.js";
import { authVerify } from "../middlewares/auth.middleware.js";

const router = Router();
router.use( authVerify ); // auth check for all route

router.route("/toggle/v/:videoId").post(toggleVideoLike);
router.route("/toggle/c/:commentId").post(toggleCommentLike);
router.route("/toggle/t/:tweetId").post(toggleTweetLike);
router.route("/videos").get(getLikedVideos);

router.route("/v/:videoId").get(getTotalLikeOfAVideo);
router.route("/c/:commentId").get(getTotalLikeOfAComment);
router.route("/t/:tweetId").get(getTotalLikeOfATweet);

export default router;