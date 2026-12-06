const express = require("express")
const { isLoggedIn } = require("../middleware/isLoggedIn")
const { isAdmin } = require("../middleware/isAdmin");
const upload = require("../config/multer");
const newsModel = require("../models/newsModel");
const newsImgModel = require("../models/newsImgModel");
const router = express()


router.post(
    '/addNews',
    isLoggedIn,
    isAdmin,
    upload.fields([
        { name: "themeImage", maxCount: 1 },
        { name: "actualImage", maxCount: 1 }
    ]),
    async (req, res) => {
        try {
            const { title, desc } = req.body;

            const themeImage = req.files?.themeImage ? req.files.themeImage[0] : undefined;
            const actualImage = req.files?.actualImage ? req.files.actualImage[0] : undefined;

            if (themeImage && themeImage.size > 25 * 1024) {
                return res.status(400).json({
                    message: "Theme image must not exceed 100 KB"
                });
            }

            if (!title) {
                return res.status(400).json({
                    message: "Title is required"
                });
            }

            let actualImageId = undefined;

            if (actualImage) {
                actualImageId = await newsImgModel.create({
                    image: actualImage?.buffer,
                    imageType: actualImage?.mimetype
                });
            }

            // Create news document
            const news = await newsModel.create({
                title,
                desc: desc || '',
                image: themeImage?.buffer,
                imageType: themeImage?.mimetype,
                newsImageId: actualImageId
            });

            res.status(201).json({
                message: "News added successfully",
                news
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);


router.get('/getNews', isLoggedIn, async (req, res) => {
    try {
        const news = await newsModel.find()
            .sort({ createdAt: -1 }).populate('comments.user', 'username _id role')

        const formattedNews = news.map(item => ({
            _id: item._id,
            title: item.title,
            desc: item.desc,
            createdAt: item.createdAt,
            newsImageId: item.newsImageId,
            likes: item.likes,
            comments: item.comments,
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

router.post('/getNewsImage/:id', isLoggedIn, async (req, res) => {
    try {
        const imageId = req.params.id
        const newsImage = await newsImgModel.findById(imageId)

        if (!newsImage) {
            return res.status(404).json({
                "message": "NewsImage Not found!"
            })
        }

        const formattedNewsImage = {
            _id: newsImage._id,
            createdAt: newsImage.createdAt,
            image: newsImage.image && newsImage.imageType
                ? `data:${newsImage.imageType};base64,${newsImage.image.toString('base64')}`
                : null
        }

        res.status(200).json({
            message: "NewsImage fetched successfully",
            data: formattedNewsImage
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


router.post('/addNewsComment/:postId', isLoggedIn, async (req, res) => {
    try {
        const { postId } = req.params;
        const { desc } = req.body;

        if (!desc || !desc.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty"
            });
        }

        const news = await newsModel.findById(postId);

        if (!news) {
            return res.status(404).json({
                message: "News article not found"
            });
        }

        news.comments.push({
            user: req.user._id,
            desc: desc.trim()
        });

        await news.save();

        await news.populate('comments.user', 'username role');

        res.status(201).json({
            message: "Comment added successfully",
            data: news
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


module.exports = router