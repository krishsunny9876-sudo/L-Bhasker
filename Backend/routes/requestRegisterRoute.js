const express = require("express");
const { getAllRegRequest, checkRegRequest } = require("../controller/regRequestController");
const { isLoggedIn } = require("../middleware/isLoggedIn");
const { isAdmin } = require("../middleware/isAdmin");
const router = express.Router()

router.get("/allRequest", isLoggedIn, isAdmin, getAllRegRequest)

router.get("/checkRequest/:keys", checkRegRequest)

module.exports = router