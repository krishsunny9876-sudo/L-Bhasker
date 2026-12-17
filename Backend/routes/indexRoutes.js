const express = require("express")
const router = express.Router()
const { landings, register, login, logout, checkUsername } = require("../controller/indexController")

router.get("/landing", landings);

router.post("/register", register);

router.post("/login", login)

router.post("/logout", logout)

router.get('/checkUsername/:username', checkUsername)

module.exports = router