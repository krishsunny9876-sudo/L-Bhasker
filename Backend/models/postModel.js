const mongoose = require("mongoose")

const postModel = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    desc: {
        type: String
    },
    image: {
        type: Buffer
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
    },
    likes: {
        type: Number,
        default: 0
    },
    comments: [
        {
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'user'
            },
            desc: {
                type: String,
                required: true
            }
        }
    ]
}, {
    timestamps: true
})

module.exports = mongoose.model('post', postModel)