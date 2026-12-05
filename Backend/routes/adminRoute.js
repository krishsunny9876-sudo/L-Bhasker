const express = require("express")
const { isLoggedIn } = require("../middleware/isLoggedIn")
const { isAdmin } = require("../middleware/isAdmin")
const registerRequest = require("../models/registerRequest")
const userModel = require("../models/userModel")
const { registerSchema } = require("../utils/joiCheck")
const router = express.Router()
const bcrypt = require("bcrypt")
const generateToken = require("../utils/tokenGenerate")

if (process.env.NODE_ENV === "development") {
    router.get("/checkDev", (req, res) => {
        res.status(200).json({
            "message": "development phase!",
            "data": true
        })
    })

    router.post("/addAdmin", async (req, res) => {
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

        } catch (err) {

            if (err.code === 11000) {
                return res.status(409).json({
                    message: "Username or email already exists!"
                });
            }

            return res.status(500).json({
                message: "Something went wrong!",
                data: null
            });
        }
    })
} else {
    router.get("/checkDev", (req, res) => {
        res.status(401).json({
            "message": "You are not authorized!",
            "data": false
        })
    })
}

router.post("/addUser", isLoggedIn, isAdmin, async (req, res) => {
    try {
        const { key } = req.body;

        const request = await registerRequest.findOne({ key });

        if (!request) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        if (request.status !== "pending") {
            return res.status(400).json({
                message: "This request has already been processed"
            });
        }

        const existingUser = await userModel.findOne({
            $or: [
                { email: request.email },
                { username: request.username }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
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

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Something went wrong!"
        });
    }
});

router.get("/allUsers", isLoggedIn, isAdmin, async (req, res) => {
    try {
        const users = await userModel.find().select("username role")
        res.status(200).json({
            message: "Users Fetched successfully!",
            data: users
        })
    } catch (err) {
        return res.status(500).json({
            message: "Something went wrong!",
            data: null
        });
    }
})

module.exports = router