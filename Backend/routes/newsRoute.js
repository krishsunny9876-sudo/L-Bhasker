const express = require("express")
const { isLoggedIn } = require("../middleware/isLoggedIn")
const { isAdmin } = require("../middleware/isAdmin");
const upload = require("../config/multer");
const newsModel = require("../models/newsModel");
const newsImgModel = require("../models/newsImgModel");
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

router.post('/addNews', isLoggedIn, isAdmin, upload.fields([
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
                    message: "Theme image must not exceed 25 KB"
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

router.put('/editNews/:newsId', isLoggedIn, isAdmin, upload.fields([
    { name: "themeImage", maxCount: 1 },
    { name: "actualImage", maxCount: 1 }
]), async (req, res) => {
    let newImageId;

    try {
        const { newsId } = req.params;
        const { title, desc } = req.body;

        const themeImage = req.files?.themeImage?.[0];
        const actualImage = req.files?.actualImage?.[0];

        const news = await newsModel.findById(newsId);

        if (!news) {
            return res.status(404).json({
                message: "News not found"
            });
        }

        // Validate theme image size
        if (themeImage && themeImage.size > 25 * 1024) {
            return res.status(400).json({
                message: "Theme image must not exceed 25 KB"
            });
        }

        // Prepare update object
        const updateData = {};

        if (title !== undefined) updateData.title = title;
        if (desc !== undefined) updateData.desc = desc;

        // Update theme image if provided
        if (themeImage) {
            updateData.image = themeImage.buffer;
            updateData.imageType = themeImage.mimetype;
        }

        // Create new actual image if provided
        if (actualImage) {
            const newImage = await newsImgModel.create({
                image: actualImage.buffer,
                imageType: actualImage.mimetype
            });

            newImageId = newImage._id;
            updateData.newsImageId = newImageId;
        }

        // Update news document
        const updatedNews = await newsModel.findByIdAndUpdate(
            newsId,
            { $set: updateData },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedNews) {
            throw new Error("News update failed");
        }

        // Delete old image after successful update
        if (actualImage && news.newsImageId) {
            await newsImgModel.findByIdAndDelete(news.newsImageId);
        }

        return res.status(200).json({
            message: "News updated successfully",
            data: updatedNews
        });

    } catch (error) {

        // Cleanup newly created image if news update fails
        if (newImageId) {
            await newsImgModel.findByIdAndDelete(newImageId).catch(console.error);
        }

        console.log(error);

        return res.status(500).json({
            message: error.message
        });
    }
});

router.delete('/deleteNews/:newsId', isLoggedIn, isAdmin, async (req, res) => {
    try {
        const { newsId } = req.params;

        const news = await newsModel.findById(newsId);

        if (!news) {
            return res.status(404).json({
                message: "News not found"
            });
        }

        // Delete actual image if it exists
        if (news.newsImageId) {
            await newsImgModel.findByIdAndDelete(news.newsImageId);
        }

        // Delete news document
        await newsModel.findByIdAndDelete(newsId);

        return res.status(200).json({
            message: "News deleted successfully"
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
});

router.get('/getNews/:page/:limit', isLoggedIn, async (req, res) => {
    try {
        const page = req.params.page || 1;
        const limit = req.params.limit || 3;
        const skip = (page - 1) * limit
        const totalPages = await newsModel.countDocuments()

        const news = await newsModel.find()
            .sort({ createdAt: -1 }).skip(skip).limit(limit).populate('comments.user', 'username role')

        const formattedNews = news.map(item => ({
            _id: item._id,
            title: item.title,
            desc: item.desc,
            createdAt: item.createdAt,
            newsImageId: item.newsImageId,
            likes: item.likes,
            comments: item.comments,
            type: item.type,
            image: item.image && item.imageType
                ? `data:${item.imageType};base64,${item.image.toString('base64')}`
                : null
        }));

        res.status(200).json({
            message: "News fetched successfully",
            data: {
                data: sortedComment(formattedNews),
                total: Math.ceil(totalPages / limit)
            }
        });

    } catch (error) {
        console.log(error)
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
            data: sortedComment(news)
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

router.post('/addNewsLike/:newsId', isLoggedIn, async (req, res) => {
    try {
        const { newsId } = req.params;
        const userId = req.user._id;

        const news = await newsModel.findById(newsId);

        if (!news) {
            return res.status(404).json({
                message: "News not found"
            });
        }

        const alreadyLiked = news.likes.includes(userId);

        const updatedNews = await newsModel.findByIdAndUpdate(
            newsId,
            alreadyLiked
                ? { $pull: { likes: userId } }
                : { $addToSet: { likes: userId } },
            { returnDocument: 'after' }
        ).populate('comments.user', 'username role')

        return res.status(200).json({
            message: alreadyLiked ? "Like removed" : "Like added",
            data: sortedComment(updatedNews)
        });

    } catch (err) {
        console.log(err)
        return res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
});

router.put('/editNewsComment/:newsId/:commentId', isLoggedIn, async (req, res) => {
    try {
        const { newsId, commentId } = req.params;
        const { desc } = req.body;
        const userId = req.user._id;

        if (!desc || !desc.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty"
            });
        }

        const news = await newsModel.findOneAndUpdate(
            {
                _id: newsId,
                comments: {
                    $elemMatch: {
                        _id: commentId,
                        user: userId
                    }
                }
            },
            {
                $set: {
                    "comments.$.desc": desc
                }
            },
            { returnDocument: 'after' }
        ).populate('comments.user', 'username role')

        if (!news) {
            return res.status(404).json({
                message: "News or comment not found, or unauthorized"
            });
        }

        return res.status(200).json({
            message: "Comment updated successfully",
            data: sortedComment(news)
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
});

router.delete('/deleteNewsComment/:newsId/:commentId', isLoggedIn, async (req, res) => {
    try {
        const { newsId, commentId } = req.params;
        const userId = req.user._id;

        const news = await newsModel.findOneAndUpdate(
            {
                _id: newsId,
                comments: {
                    $elemMatch: {
                        _id: commentId,
                        user: userId
                    }
                }
            },
            {
                $pull: {
                    comments: {
                        _id: commentId,
                        user: userId
                    }
                }
            },
            { returnDocument: 'after' }
        ).populate('comments.user', 'username role');

        if (!news) {
            return res.status(404).json({
                message: "News or comment not found, or unauthorized"
            });
        }

        return res.status(200).json({
            message: "Comment deleted successfully",
            data: sortedComment(news)
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
});

module.exports = router