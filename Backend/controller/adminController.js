const registerRequest = require("../models/registerRequest")
const userModel = require("../models/userModel")
const { registerSchema } = require("../utils/joiCheck")
const bcrypt = require("bcrypt")
const generateToken = require("../utils/tokenGenerate")
const { asyncHandler } = require("../utils/handlers")
const ApiError = require("../utils/apiError")

const addAdmin = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    const { error } = registerSchema.validate({
        username,
        email,
        password
    });

    if (error) {
        throw new ApiError(400, "Please provide valid details!")
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const userExist = await userModel.findOne({
        $or: [
            { username: normalizedUsername },
            { email: normalizedEmail }
        ]
    });

    if (userExist) {
        throw new ApiError(409, "Username or email already exist!")
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const userCreated = await userModel.create({
        username: normalizedUsername,
        email: normalizedEmail,
        password: hashedPassword,
        role: 'admin'
    });

    const token = generateToken(userCreated)

    res.cookie("token", token, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/'
    })

    const { password: _, ...safeUser } = userCreated.toObject();

    return res.status(201).json({
        message: "User created successfully",
        data: safeUser
    });
})

const addUser = asyncHandler(async (req, res) => {
    const { key } = req.body;

    const request = await registerRequest.findOne({ key });

    if (!request) {
        throw new ApiError(404, "user request not found!")
    }

    if (request.status !== "pending") {
        throw new ApiError(400, "request has already been proceed!")
    }

    const existingUser = await userModel.findOne({
        $or: [
            { email: request.email },
            { username: request.username }
        ]
    });

    if (existingUser) {
        throw new ApiError(409, "Username or email already exist!")
    }

    await userModel.create({
        username: request.username,
        email: request.email,
        password: request.password
    });

    request.status = "accepted";
    await request.save();

    return res.status(201).json({
        message: "User added successfully"
    });
})

const getAllUser = asyncHandler(async (req, res) => {
    const users = await userModel.find().select("username role")
    res.status(200).json({
        message: "Users Fetched successfully!",
        data: users
    })
})

module.exports = { addAdmin, addUser, getAllUser }