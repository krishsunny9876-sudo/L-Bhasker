const express = require("express")
const router = express.Router()
const { registerSchema, loginSchema } = require("../utils/joiCheck")
const userModel = require("../models/userModel")
const postModel = require("../models/postModel")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const generateToken = require("../utils/tokenGenerate")

router.get("/", (req, res) => {
    res.send("Index Router is working!")
})

router.get("/landing", async (req, res) => {
    console.log("Entered landing request");

    try {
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

        return res.status(200).json({
            message: "User fetched successfully",
            data: user
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            data: null
        });
    }
});

router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const { error } = registerSchema.validate({
            username,
            email,
            password
        });

        if (error) {
            return res.status(400).json({
                message: "Please provide valid details!"
            });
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
            return res.status(409).json({
                message: "Username or email already exists!"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const userCreated = await userModel.create({
            username: normalizedUsername,
            email: normalizedEmail,
            password: hashedPassword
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

    } catch (err) {

        if (err.code === 11000) {
            return res.status(409).json({
                message: "Username or email already exists!"
            });
        }

        console.error("Registration error:", err);

        return res.status(500).json({
            message: "Something went wrong!",
            data: null
        });
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const { error } = loginSchema.validate({
            email,
            password
        });

        if (error) {
            return res.status(401).json({
                message: "Please provide valid details!"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const userExist = await userModel.findOne({ email: normalizedEmail });

        if (!userExist) {
            return res.status(401).json({
                "message": "Invalid email or password!"
            })
        }
        const checkPass = await bcrypt.compare(password, userExist.password)

        if (!checkPass) {
            return res.status(400).json({
                "message": "Invalid email or password!"
            })
        }

        const token = generateToken(userExist)

        res.cookie("token", token, {
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            path: '/'
        })
        const { password: _, ...safeUser } = userExist.toObject();

        return res.status(200).json({
            message: "User logged-in successfully",
            data: safeUser
        });

    } catch (err) {
        return res.status(500).json({
            message: "Something went wrong!",
            data: null
        });
    }
})

router.post("/logout", async (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/"
    })
    res.status(200).json({
        "message": "logout successFully"
    })
})

module.exports = router