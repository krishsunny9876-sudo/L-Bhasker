const mongoose = require("mongoose")

const newsModel = mongoose.Schema({
    type: {
        type: String,
        default: "news"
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
    newsImageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'newsImg'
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

module.exports = mongoose.model('news', newsModel)