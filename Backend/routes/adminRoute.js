const express = require("express")
const { isLoggedIn } = require("../middleware/isLoggedIn")
const { isAdmin } = require("../middleware/isAdmin")
const router = express.Router()
const { addAdmin, addUser, getAllUser } = require("../controller/adminController")

if (process.env.NODE_ENV === "development") {
    router.get("/checkDev", (req, res) => {
        res.status(200).json({
            "message": "development phase!",
            "data": true
        })
    })

    router.post("/addAdmin", addAdmin)
} else {
    router.get("/checkDev", (req, res) => {
        res.status(401).json({
            "message": "You are not authorized!",
            "data": false
        })
    })
}

router.post("/addUser", isLoggedIn, isAdmin, addUser);

router.get("/allUsers", isLoggedIn, isAdmin, getAllUser)

module.exports = router