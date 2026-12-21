const express = require("express")
const router = express()
const { isLoggedIn } = require("../middleware/isLoggedIn")
const { isAdmin } = require("../middleware/isAdmin");
const upload = require("../config/multer");
const { addNews, editNews, deleteNews,
    getNews, getNewsImg, addNewsComment,
    addNewsLike, editNewsComment,
    deleteNewsComment } = require("../controller/newsController");

router.post('/addNews', isLoggedIn, isAdmin, upload.fields([
    { name: "themeImage", maxCount: 1 },
    { name: "actualImage", maxCount: 1 }
]), addNews);

router.put('/editNews/:newsId', isLoggedIn, isAdmin, upload.fields([
    { name: "themeImage", maxCount: 1 },
    { name: "actualImage", maxCount: 1 }
]), editNews);

router.delete('/deleteNews/:newsId', isLoggedIn, isAdmin, deleteNews);

router.get('/getNews/:page/:limit', isLoggedIn, getNews);

router.post('/getNewsImage/:id', isLoggedIn, getNewsImg);

router.post('/addNewsComment/:postId', isLoggedIn, addNewsComment);

router.post('/addNewsLike/:newsId', isLoggedIn, addNewsLike);

router.put('/editNewsComment/:newsId/:commentId', isLoggedIn, editNewsComment);

router.delete('/deleteNewsComment/:newsId/:commentId', isLoggedIn, deleteNewsComment);

module.exports = router