import { asyncHandler } from "../utils/async_handler.js";
import { ApiResponse } from "../utils/Api_Response.js";

// healthcheck response that simply returns the OK status as json with a message
const healthcheck = asyncHandler(async (req, res) => {
    return res.status(200).json(new ApiResponse(
        200,
        "Everything working poperly.",
        { company: "videoTube", owner: "arijit mondal" }
    ));
});

export { healthcheck };