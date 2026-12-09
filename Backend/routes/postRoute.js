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

            const actualImage = req.file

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

            // Create post document
            const post = await postModel.create({
                title,
                desc: desc || '',
                postImageId: actualImageId ? actualImageId._id : undefined,
                user: req.user._id
            });

            res.status(201).json({
                message: "post added successfully",
                post
            });

        } catch (error) {
            console.log(error)
            res.status(500).json({
                message: error.message
            });
        }
    }
);

router.get('/getPost/:page/:limit', isLoggedIn, async (req, res) => {
    try {
        const page = req.params.page || 1;
        const limit = req.params.limit || 3;
        const skip = (page - 1) * limit
        const totalPages = await postModel.countDocuments()

        const post = await postModel.find()
            .sort({ createdAt: -1 }).skip(skip).limit(limit).populate('user', 'username role').populate('comments.user', 'username role');

        res.status(200).json({
            message: "Posts fetched successfully",
            data: {
                data: sortedComment(post),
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

router.post('/addPostLike/:postId', isLoggedIn, async (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user._id;

        const post = await postModel.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: "post not found"
            });
        }

        const alreadyLiked = post.likes.includes(userId);

        const updatedPost = await postModel.findByIdAndUpdate(
            postId,
            alreadyLiked
                ? { $pull: { likes: userId } }
                : { $addToSet: { likes: userId } },
            { returnDocument: 'after' }
        ).populate('user', 'username role').populate('comments.user', 'username role');

        return res.status(200).json({
            message: alreadyLiked ? "Like removed" : "Like added",
            data: sortedComment(updatedPost)
        });

    } catch (err) {
        console.log(err)
        return res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
});

router.post('/addPostComment/:postId', isLoggedIn, async (req, res) => {
    try {
        const { postId } = req.params;
        const { desc } = req.body;

        if (!desc || !desc.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty"
            });
        }

        const post = await postModel.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: "post article not found"
            });
        }

        post.comments.push({
            user: req.user._id,
            desc: desc.trim()
        });

        await post.save();

        await post.populate('user', 'username role');
        await post.populate('comments.user', 'username role');

        res.status(201).json({
            message: "Comment added successfully",
            data: sortedComment(post)
        });

    } catch (error) {
        console.log(error)
        res.status(500).json({
            message: error.message
        });
    }
});

router.put('/editPostComment/:postId/:commentId', isLoggedIn, async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const { desc } = req.body;
        const userId = req.user._id;

        if (!desc || !desc.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty"
            });
        }

        const post = await postModel.findOneAndUpdate(
            {
                _id: postId,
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
        ).populate('user', 'username role').populate('comments.user', 'username role');

        if (!post) {
            return res.status(404).json({
                message: "post or comment not found, or unauthorized"
            });
        }

        return res.status(200).json({
            message: "Comment updated successfully",
            data: sortedComment(post)
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
});

router.delete('/deletePostComment/:postId/:commentId', isLoggedIn, async (req, res) => {
    try {
        const { postId, commentId } = req.params;
        const userId = req.user._id;

        const post = await postModel.findOneAndUpdate(
            {
                _id: postId,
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
        ).populate('user', 'username role').populate('comments.user', 'username role');

        if (!post) {
            return res.status(404).json({
                message: "post or comment not found, or unauthorized"
            });
        }

        return res.status(200).json({
            message: "Comment deleted successfully",
            data: sortedComment(post)
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error",
            error: err.message
        });
    }
});

router.put('/editPost/:postId', isLoggedIn, upload.single('image'), async (req, res) => {
    let postImageId;

    try {
        const { postId } = req.params;
        const { title, desc } = req.body;

        const actualImage = req.file

        let post = undefined;

        if (req.user.role === 'admin') {
            post = await postModel.findById(postId);
        } else {
            post = await postModel.findOne({ _id: postId, user: req.user._id });
        }

        if (!post) {
            return res.status(404).json({
                message: "post not found"
            });
        }

        // Prepare update object
        const updateData = {};

        if (title !== undefined) updateData.title = title;
        if (desc !== undefined) updateData.desc = desc;

        // Create new actual image if provided
        if (actualImage) {
            const newImage = await postImgModel.create({
                image: actualImage.buffer,
                imageType: actualImage.mimetype
            });

            postImageId = newImage._id;
            updateData.postImageId = postImageId;
        }

        // Update post document
        const updatedPost = await postModel.findByIdAndUpdate(
            postId,
            { $set: updateData },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedPost) {
            throw new Error("post update failed");
        }

        // Delete old image after successful update
        if (actualImage && post.postImageId) {
            await postImgModel.findByIdAndDelete(post.postImageId);
        }

        return res.status(200).json({
            message: "post updated successfully",
            data: updatedPost
        });

    } catch (error) {

        console.log(error)

        // Cleanup newly created image if post update fails
        if (postImageId) {
            await postImgModel.findByIdAndDelete(postImageId).catch(console.error);
        }

        return res.status(500).json({
            message: error.message
        });
    }
});

router.delete('/deletepost/:postId', isLoggedIn, async (req, res) => {
    try {
        const { postId } = req.params;

        let post = undefined;

        if (req.user.role === 'admin') {
            post = await postModel.findById(postId);
        } else {
            post = await postModel.findOne({ _id: postId, user: req.user._id });
        }

        if (!post) {
            return res.status(404).json({
                message: "post not found"
            });
        }

        // Delete actual image if it exists
        if (post.postImageId) {
            await postImgModel.findByIdAndDelete(post.postImageId);
        }

        // Delete post document
        await postModel.findByIdAndDelete(postId);

        return res.status(200).json({
            message: "post deleted successfully"
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
});

module.exports = router