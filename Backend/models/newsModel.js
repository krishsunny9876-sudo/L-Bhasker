const mongoose = require("mongoose")

const newsModel = mongoose.Schema({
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
            }
        }
    ]
}, {
    timestamps: true
})

module.exports = mongoose.model('news', newsModel)