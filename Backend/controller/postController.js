const postImgModel = require("../models/postImgModel");
const postModel = require("../models/postModel");
const ApiError = require("../utils/apiError");
const { asyncHandler } = require("../utils/handlers");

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

const addPost = asyncHandler(async (req, res) => {
    const { title, desc } = req.body;

    const actualImage = req.file

    if (!title) {
        throw new ApiError(400, "Title is Required!")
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
        data: post
    })
})

const getPost = asyncHandler(async (req, res) => {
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
    })
})

const getPostImg = asyncHandler(async (req, res) => {
    const imageId = req.params.id
    const postImage = await postImgModel.findById(imageId)

    if (!postImage) {
        throw new ApiError(404, "PostImage not found!")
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
    })
})

const addPostLike = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const userId = req.user._id;

    const post = await postModel.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post Not Found!")
    }

    const alreadyLiked = post.likes.some(
        id => id.equals(userId)
    );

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
    })
})

const addPostComment = asyncHandler(async (req, res) => {
    const { postId } = req.params;
    const { desc } = req.body;

    if (!desc || !desc.trim()) {
        throw new ApiError(400, "Comment cannot be empty!")
    }

    const post = await postModel.findById(postId);

    if (!post) {
        throw new ApiError(404, "Post not found!")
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
    })
})

const editPostComment = asyncHandler(async (req, res) => {
    const { postId, commentId } = req.params;
    const { desc } = req.body;
    const userId = req.user._id;

    if (!desc || !desc.trim()) {
        throw new ApiError(400, "Comment cannot be empty!")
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
        throw new ApiError(404, "Post or comment not found!")
    }

    return res.status(200).json({
        message: "Comment updated successfully",
        data: sortedComment(post)
    })
})

const deletePostComment = asyncHandler(async (req, res) => {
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
        throw new ApiError(404, "Post or comment not found!")
    }

    return res.status(200).json({
        message: "Comment deleted successfully",
        data: sortedComment(post)
    })
})

const editPost = asyncHandler(async (req, res) => {
    let postImageId;
    let updateCommitted = false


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
        throw new ApiError(404, "Post not found!");
    }

    // Prepare update object
    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (desc !== undefined) updateData.desc = desc;

    try {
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
            throw new ApiError(500, "News update failed!");
        }

        updateCommitted = true

        // Delete old image after successful update
        if (actualImage && post.postImageId) {
            await postImgModel.findByIdAndDelete(post.postImageId).catch(console.error)
            //we're using .catch and console.error because it's a secondry operation error-
            //-and first operation completed successfully, so now we don't want-
            //-to show user another error
        }

        return res.status(200).json({
            message: "post updated successfully",
            data: updatedPost
        });

    } catch (error) {
        // Cleanup newly created image if post update fails
        if (postImageId && !updateCommitted) {
            await postImgModel.findByIdAndDelete(postImageId).catch(console.error);
            //we're using .catch and console.error because it's a secondry operation error-
            //-and first operation completed successfully, so now we don't want-
            //-to show user another error
        }

        throw error;
    }
})

const deletePost = asyncHandler(async (req, res) => {
    const { postId } = req.params;

    let post = undefined;

    if (req.user.role === 'admin') {
        post = await postModel.findById(postId);
    } else {
        post = await postModel.findOne({ _id: postId, user: req.user._id });
    }

    if (!post) {
        throw new ApiError(404, "Post not found!")
    }

    // Delete actual image if it exists
    if (post.postImageId) {
        await postImgModel.findByIdAndDelete(post.postImageId);
    }

    // Delete post document
    await postModel.findByIdAndDelete(postId);

    return res.status(200).json({
        message: "post deleted successfully"
    })
})

module.exports = { addPost, editPost, deletePost, getPost, getPostImg, addPostLike, addPostComment, editPostComment, deletePostComment }