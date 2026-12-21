const { registerSchema, loginSchema } = require("../utils/joiCheck")
const userModel = require("../models/userModel")
const postModel = require("../models/postModel")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const generateToken = require("../utils/tokenGenerate")
const registerRequest = require("../models/registerRequest")
const newsModel = require("../models/newsModel")
const { asyncHandler } = require("../utils/handlers")
const ApiError = require("../utils/apiError")

const landings = asyncHandler(async (req, res) => {

    const token = req.cookies.token
    if (!token) {
        throw new ApiError(401, "Authentication required!");
    }

    let data;
    try {
        data = jwt.verify(token, process.env.JWT_KEYS);
    } catch (error) {
        throw new ApiError(401, "Invalid or expired token!");
    }

    const user = await userModel
        .findById(data._id)
        .select("-password")
        .populate("profile.post");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json({
        message: "User fetched successfully",
        data: user
    });
})

const register = asyncHandler(async (req, res) => {
    const { username, email, password, key } = req.body;

    const { error } = registerSchema.validate({
        username,
        email,
        password
    });

    if (error || username.trim().split(' ').length > 1) {
        throw new ApiError(400, "Please provide valid details!");
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const requestExist = await registerRequest.findOne({
        $or: [
            { username: normalizedUsername },
            { email: normalizedEmail }
        ]
    });

    if (requestExist) {
        throw new ApiError(409, "Username or Email already exist!");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const requestCreated = await registerRequest.create({
        username: normalizedUsername,
        email: normalizedEmail,
        password: hashedPassword,
        key
    });

    const { password: _, ...safeRequest } = requestCreated.toObject();

    return res.status(201).json({
        message: "Request sent successfully",
        data: safeRequest
    });
})

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const { error } = loginSchema.validate({
        email,
        password
    });

    if (error) {
        throw new ApiError(401, "Please provide vaild details!")
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userExist = await userModel.findOne({ email: normalizedEmail });

    if (!userExist) {
        throw new ApiError(401, "Invalid email or password!")
    }
    const checkPass = await bcrypt.compare(password, userExist.password)

    if (!checkPass) {
        throw new ApiError(400, "Invalid email or password!")
    }

    const token = generateToken(userExist)

    res.cookie("token", token, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: '/'
    })
    const { password: _, ...safeUser } = userExist.toObject();

    return res.status(200).json({
        message: "User logged-in successfully",
        data: safeUser
    });
})

const logout = async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    })
    res.status(200).json({
        "message": "logout successFully"
    })
}

const checkUsername = asyncHandler(async (req, res) => {
    const { username } = req.params;

    if (username.length < 3) {
        throw new ApiError(400, "Username must have atleast 3 charators!")
    }

    const checkedName = await userModel.findOne({ username })

    if (checkedName) {
        throw new ApiError(409, "Username is already taken!", false)
    } else {
        return res.status(200).json({
            "message": "Username is available",
            "data": true
        })
    }
})

module.exports = { landings, register, login, logout, checkUsername }