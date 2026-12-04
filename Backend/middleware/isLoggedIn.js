
const userModel = require("../models/userModel");
const jwt = require("jsonwebtoken");

const isLoggedIn = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        let data;

        try {
            data = jwt.verify(token, process.env.JWT_KEYS);
        } catch (error) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        const user = await userModel
            .findById(data._id)
            .select("-password")
            .populate("profile.post");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports.isLoggedIn = isLoggedIn;