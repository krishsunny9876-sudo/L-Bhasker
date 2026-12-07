const mongoose = require("mongoose")

const postImgModel = mongoose.Schema({
    image: {
        type: Buffer,
        required: false
    },
    imageType: {
        type: String
    }
}, {
    timestamps: true
})

module.exports = mongoose.model('postImg', postImgModel)