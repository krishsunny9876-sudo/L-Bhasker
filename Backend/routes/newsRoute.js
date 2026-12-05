const express = require("express")
const { isLoggedIn } = require("../middleware/isLoggedIn")
const { isAdmin } = require("../middleware/isAdmin");
const upload = require("../config/multer");
const newsModel = require("../models/newsModel");
const router = express()

router.post('/addNews', isLoggedIn, isAdmin, upload.single("image"), async (req, res) => {
    try {
        const { title, desc } = req.body;

        const news = await newsModel.create({
            title,
            desc,
            image: req.file ? req.file.buffer : undefined,
            imageType: req.file ? req.file.mimetype : undefined
        });

        res.status(201).json({
            message: "News added successfully",
            news
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})

router.get('/getNews', isLoggedIn, async (req, res) => {
    try {
        const news = await newsModel.find()
            .sort({ createdAt: -1 });

        const formattedNews = news.map(item => ({
            _id: item._id,
            title: item.title,
            desc: item.desc,
            createdAt: item.createdAt,

            image: item.image && item.imageType
                ? `data:${item.imageType};base64,${item.image.toString('base64')}`
                : null
        }));

        res.status(200).json({
            message: "News fetched successfully",
            data: formattedNews
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router