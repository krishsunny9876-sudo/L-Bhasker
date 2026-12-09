const express = require("express")
const router = express.Router()
const { registerSchema, loginSchema } = require("../utils/joiCheck")
const userModel = require("../models/userModel")
const postModel = require("../models/postModel")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const generateToken = require("../utils/tokenGenerate")
const registerRequest = require("../models/registerRequest")
const newsModel = require("../models/newsModel")

router.get("/", (req, res) => {
    res.send("Index Router is working!")
})

router.get("/landing", async (req, res) => {
    try {
        await newsModel.updateMany(
            {},
            {
                $set: { type: "news" }
            }
        );
        await postModel.updateMany(
            {},
            {
                $set: { type: "post" }
            }
        );
        const token = req.cookies.token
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
        const { username, email, password, key } = req.body;

        const { error } = registerSchema.validate({
            username,
            email,
            password
        });

        if (error || username.trim().split(' ').length > 1) {
            return res.status(400).json({
                message: "Please provide valid details!"
            });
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
            return res.status(409).json({
                message: "Username or email already exists!"
            });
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
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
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
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    })
    res.status(200).json({
        "message": "logout successFully"
    })
})

router.get('/checkUsername/:username', async (req, res) => {
    try {
        const { username } = req.params;

        if (username.length < 3) {
            return res.status(400).json({
                message: "Username must have atleast 3 chracters",
                data: null
            });
        }

        const checkedName = await userModel.findOne({ username })

        if (checkedName) {
            return res.status(409).json({
                "message": "Username is already taken!",
                "data": false
            })
        } else {
            return res.status(200).json({
                "message": "Username is available",
                "data": true
            })
        }
    } catch (err) {
        return res.status(500).json({
            message: "Something went wrong!",
            data: null
        });
    }
})
module.exports = router