const registerRequest = require("../models/registerRequest");
const ApiError = require("../utils/apiError");
const { asyncHandler } = require("../utils/handlers");

const getAllRegRequest = asyncHandler(async (req, res) => {
    const requests = await registerRequest.find().select("key status email username")
    res.status(200).json({
        message: "Requests Fetched successfully!",
        data: requests
    })
})

const checkRegRequest = asyncHandler(async (req, res) => {
    const keys = req.params.keys
    const requests = await registerRequest.findOne({ key: keys }).select("status")
    if (!requests) {
        throw new ApiError(404, "Request not there!", '')
    }
    return res.status(200).json({
        message: "Request Fetched successfully!",
        data: requests.status
    })
})

module.exports = { getAllRegRequest, checkRegRequest }