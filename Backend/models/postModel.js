const mongoose = require("mongoose")

const postModel = mongoose.Schema({
    type: {
        type: String,
        default: "post"
    },
    title: {
        type: String,
        required: true
    },
    desc: {
        type: String
    },
    image: {
        type: Buffer,
        required: false
    },
    imageType: {
        type: String
    },
    postImageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'postImg'
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],
    comments: [
        {
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'user'
            },
            desc: {
                type: String,
                required: true
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ]
}, {
    timestamps: true
})

module.exports = mongoose.model('post', postModel)