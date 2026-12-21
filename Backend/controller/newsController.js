const newsModel = require("../models/newsModel");
const newsImgModel = require("../models/newsImgModel");
const { asyncHandler } = require("../utils/handlers");
const ApiError = require("../utils/apiError");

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

const addNews = asyncHandler(async (req, res) => {
    const { title, desc } = req.body;

    const themeImage = req.files?.themeImage ? req.files.themeImage[0] : undefined;
    const actualImage = req.files?.actualImage ? req.files.actualImage[0] : undefined;

    if (themeImage && themeImage.size > 25 * 1024) {
        throw new ApiError(400, "Theme image must not exceed 25kb!")
    }

    if (!title) {
        throw new ApiError(400, "Title is required!")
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
})

const editNews = asyncHandler(async (req, res) => {
    let newImageId;
    let updateCommitted = false;

    const { newsId } = req.params;
    const { title, desc } = req.body;

    const themeImage = req.files?.themeImage?.[0];
    const actualImage = req.files?.actualImage?.[0];

    const news = await newsModel.findById(newsId);

    if (!news) {
        throw new ApiError(404, "News not found!");
    }

    if (themeImage && themeImage.size > 25 * 1024) {
        throw new ApiError(400, "Theme image must not exceed 25kb!");
    }

    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (desc !== undefined) updateData.desc = desc;

    if (themeImage) {
        updateData.image = themeImage.buffer;
        updateData.imageType = themeImage.mimetype;
    }

    try {
        if (actualImage) {
            const newImage = await newsImgModel.create({
                image: actualImage.buffer,
                imageType: actualImage.mimetype
            });

            newImageId = newImage._id;
            updateData.newsImageId = newImageId;
        }

        const updatedNews = await newsModel.findByIdAndUpdate(
            newsId,
            { $set: updateData },
            { returnDocument: "after", runValidators: true }
        );

        if (!updatedNews) {
            throw new ApiError(500, "News update failed!");
        }

        // News document now points to the new image.
        updateCommitted = true;

        // Delete old image (best effort).
        if (actualImage && news.newsImageId) {
            await newsImgModel.findByIdAndDelete(news.newsImageId)
                .catch(console.error);
            //we're using .catch and console.error because it's a secondry operation error-
            //-and first operation completed successfully, so now we don't want-
            //-to show user another error
        }

        return res.status(200).json({
            message: "News updated successfully",
            data: updatedNews
        });
    } catch (error) {
        // Delete new image only if news update wasn't committed.
        if (newImageId && !updateCommitted) {
            await newsImgModel.findByIdAndDelete(newImageId)
                .catch(console.error);
            //we're using .catch and console.error because it's a secondry operation error-
            //-and first operation completed successfully, so now we don't want-
            //-to show user another error
        }

        throw error;
    }
});

const deleteNews = asyncHandler(async (req, res) => {
    const { newsId } = req.params;

    const news = await newsModel.findById(newsId);

    if (!news) {
        throw new ApiError(404, "News not found!")
    }

    // Delete actual image if it exists
    if (news.newsImageId) {
        await newsImgModel.findByIdAndDelete(news.newsImageId)
    }

    // Delete news document
    await newsModel.findByIdAndDelete(newsId);

    return res.status(200).json({
        message: "News deleted successfully"
    });
})

const getNews = asyncHandler(async (req, res) => {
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
    })
})

const getNewsImg = asyncHandler(async (req, res) => {
    const imageId = req.params.id
    const newsImage = await newsImgModel.findById(imageId)

    if (!newsImage) {
        throw new ApiError(404, "NewsImage Not found!")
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
})

const addNewsComment = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const { desc } = req.body;

    if (!desc || !desc.trim()) {
        throw new ApiError(400, "Comment Cannot be empty!")
    }

    const news = await newsModel.findById(postId);

    if (!news) {
        throw new ApiError(404, "News not found!")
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
    })
})

const addNewsLike = asyncHandler(async (req, res) => {
    const { newsId } = req.params;
    const userId = req.user._id;

    const news = await newsModel.findById(newsId);

    if (!news) {
        throw new ApiError(404, "News not found!")
    }

    const alreadyLiked = news.likes.some(
        id => id.equals(userId)
    );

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
})

const editNewsComment = asyncHandler(async (req, res) => {
    const { newsId, commentId } = req.params;
    const { desc } = req.body;
    const userId = req.user._id;

    if (!desc || !desc.trim()) {
        throw new ApiError(400, "Comment cannot be empty!")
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
        throw new ApiError(404, "News or Comment not found!")
    }

    return res.status(200).json({
        message: "Comment updated successfully",
        data: sortedComment(news)
    })
})

const deleteNewsComment = asyncHandler(async (req, res) => {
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
        throw new ApiError(404, "News or Comment not found!")
    }

    return res.status(200).json({
        message: "Comment deleted successfully",
        data: sortedComment(news)
    })
})

module.exports = { addNews, editNews, deleteNews, getNews, getNewsImg, addNewsComment, addNewsLike, editNewsComment, deleteNewsComment }