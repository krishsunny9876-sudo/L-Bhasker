const mongoose = require("mongoose")

const userModel = mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    profile: {
        image: {
            type: Buffer
        },
        bio: {
            type: String
        },
        post: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "post"
            }
        ]
    }
})

module.exports = mongoose.model('user', userModel)