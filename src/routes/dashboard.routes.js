import { Router } from "express";
import { getChannelStats, getChannelVideos } from "../controllers/dashboard.controller.js";
import { authVerify } from "../middlewares/auth.middleware.js";

const router = Router();

router.use( authVerify ); // auth verify for all routes

router.route("/stats").get(getChannelStats);
router.route("/videos").get(getChannelVideos);

export default router;