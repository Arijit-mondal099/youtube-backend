import { Router } from "express";
import { registerUser, loginUser, logoutUser, refereshAccessToken, changeUserPassword, getCurrentUser, updateAccountDetails, updateAccountAvatar, updateAccountCoverImage, getUserChannelProfile, getUserWatchHistory } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { authVerify } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register")
    .post(
        // multer middleware
        upload.fields([
            { name: "avatar", maxCount: 1 },
            { name: "coverImage", maxCount: 1 },
        ]),
        // req handler
        registerUser
    );

router.route("/login").post(loginUser);
router.route("/refresh-token").post(refereshAccessToken);

// secured routes ------------------------------

router.route("/logout").post(authVerify, logoutUser);
router.route("/current-user").get(authVerify, getCurrentUser);
router.route("/change-password").post(authVerify, changeUserPassword);
router.route("/update-account-details").patch(authVerify, updateAccountDetails);
router.route("/update-account-avatar").patch(authVerify, upload.single("avatar"), updateAccountAvatar);
router.route("/update-account-cover").patch(authVerify, upload.single("coverImage"), updateAccountCoverImage);
router.route("/channel/:username").get(authVerify, getUserChannelProfile);
router.route("/watch-history").get(authVerify, getUserWatchHistory);

export default router;
