import { Router } from "express";
import { createTweet, getUserTweets, updateTweet, deleteTweet } from "../controllers/tweet.controller.js";
import { authVerify } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(authVerify); // Apply verifyJWT middleware to all routes in this file

router.route("/create").post(createTweet);
router.route("/user/:userId").get(getUserTweets);
router.route("/update-delete/:tweetId").patch(updateTweet).delete(deleteTweet);

export default router;
