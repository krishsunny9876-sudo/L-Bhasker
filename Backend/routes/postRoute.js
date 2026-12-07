const express = require("express");
const postImgModel = require("../models/postImgModel");
const postModel = require("../models/postModel");
const { isLoggedIn } = require("../middleware/isLoggedIn");
const upload = require("../config/multer");
const router = express()

function sortedComment(data) {
    const sortComments = (item) => {
        item.comments.sort((a, b) => {
            if (a.user?.role === 'admin' && b.user?.role !== 'admin') return -1;
            if (a.user?.role !== 'admin' && b.user?.role === 'admin') return 1;

            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        return item;
    };

    return Array.isArray(data)
        ? data.map(sortComments)
        : sortComments(data);
}

router.post('/addPost', isLoggedIn, upload.single('image'),
    async (req, res) => {
        try {
            const { title, desc } = req.body;

            const actualImage = req.file;

            if (!title) {
                return res.status(400).json({
                    message: "Title is required"
                });
            }

            let actualImageId = undefined;

            if (actualImage) {
                actualImageId = await postImgModel.create({
                    image: actualImage?.buffer,
                    imageType: actualImage?.mimetype
                });
            }

            // Create news document
            const news = await postModel.create({
                title,
                desc: desc || '',
                postImageId: actualImageId._id,
                user: req.user._id
            });

            res.status(201).json({
                message: "News added successfully",
                news
            });

        } catch (error) {
            console.log(error)
            res.status(500).json({
                message: error.message
            });
        }
    }
);

router.get('/getPost', isLoggedIn, async (req, res) => {
    try {
        const news = await postModel.find()
            .sort({ createdAt: -1 }).populate('user', 'username role').populate('comments.user', 'username role');

        res.status(200).json({
            message: "Posts fetched successfully",
            data: sortedComment(news)
        });

    } catch (error) {
        console.log(error)
        res.status(500).json({
            message: error.message
        });
    }
});

router.post('/getPostImage/:id', isLoggedIn, async (req, res) => {
    try {
        const imageId = req.params.id
        const postImage = await postImgModel.findById(imageId)

        if (!postImage) {
            return res.status(404).json({
                "message": "postImage Not found!"
            })
        }

        const formattedpostImage = {
            _id: postImage._id,
            createdAt: postImage.createdAt,
            image: postImage.image && postImage.imageType
                ? `data:${postImage.imageType};base64,${postImage.image.toString('base64')}`
                : null
        }

        res.status(200).json({
            message: "PostImage fetched successfully",
            data: formattedpostImage
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router