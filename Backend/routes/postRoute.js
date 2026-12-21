const express = require("express");
const router = express()
const { isLoggedIn } = require("../middleware/isLoggedIn");
const upload = require("../config/multer");
const { addPost, getPost, getPostImg, addPostLike,
    addPostComment, editPostComment, deletePostComment,
    editPost, deletePost } = require("../controller/postController");

router.post('/addPost', isLoggedIn, upload.single('image'), addPost);

router.get('/getPost/:page/:limit', isLoggedIn, getPost);

router.post('/getPostImage/:id', isLoggedIn, getPostImg);

router.post('/addPostLike/:postId', isLoggedIn, addPostLike);

router.post('/addPostComment/:postId', isLoggedIn, addPostComment);

router.put('/editPostComment/:postId/:commentId', isLoggedIn, editPostComment);

router.delete('/deletePostComment/:postId/:commentId', isLoggedIn, deletePostComment);

router.put('/editPost/:postId', isLoggedIn, upload.single('image'), editPost);

router.delete('/deletepost/:postId', isLoggedIn, deletePost);

module.exports = router