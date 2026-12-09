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

module.exports = router