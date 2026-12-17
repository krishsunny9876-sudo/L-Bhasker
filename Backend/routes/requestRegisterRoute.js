const express = require("express");
const { getAllRegRequest, checkRegRequest } = require("../controller/regRequestController");
const router = express.Router()

router.get("/allRequest", getAllRegRequest)

router.get("/checkRequest/:keys", checkRegRequest)

module.exports = router