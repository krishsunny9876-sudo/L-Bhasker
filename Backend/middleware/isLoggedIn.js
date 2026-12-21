const userModel = require("../models/userModel");
const jwt = require("jsonwebtoken");
const { asyncHandler } = require("../utils/handlers");
const ApiError = require("../utils/apiError");

const isLoggedIn = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
        throw new ApiError(401, "Authentication required!")
    }

    let data;

    try {
        data = jwt.verify(token, process.env.JWT_KEYS);
    } catch (error) {
        throw new ApiError(401, "Invalid or expired token!")
    }

    const user = await userModel
        .findById(data._id)
        .select("-password")
        .populate("profile.post");

    if (!user) {
        throw new ApiError(404, "user not found!")
    }

    req.user = user;

    next();
})

module.exports.isLoggedIn = isLoggedIn;