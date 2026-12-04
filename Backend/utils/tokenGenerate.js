const jwt = require("jsonwebtoken")

function generateToken(user) {
    return jwt.sign({ _id: user._id }, process.env.JWT_KEYS, { expiresIn: "1w" })
}

module.exports = generateToken