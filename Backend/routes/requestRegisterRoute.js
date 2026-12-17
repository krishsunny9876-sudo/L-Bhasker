const express = require("express");
const registerRequest = require("../models/registerRequest");
const router = express.Router()

router.get("/allRequest", async (req, res) => {
    try {
        const requests = await registerRequest.find().select("key status email username")
        res.status(200).json({
            message: "Requests Fetched successfully!",
            data: requests
        })
    } catch (err) {
        return res.status(500).json({
            message: "Something went wrong!",
            data: null
        });
    }
})

router.get("/checkRequest/:keys", async (req, res) => {
    try {
        const keys = req.params.keys
        const requests = await registerRequest.findOne({ key: keys }).select("status")
        if (!requests) {
            return res.status(200).json({
                message: "Request not there!",
                data: ''
            })
        }
        return res.status(200).json({
            message: "Request Fetched successfully!",
            data: requests.status
        })
    } catch (err) {
        return res.status(500).json({
            message: "Something went wrong!",
            data: null
        });
    }
})

module.exports = router