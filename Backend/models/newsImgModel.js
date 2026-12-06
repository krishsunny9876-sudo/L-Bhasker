const mongoose = require("mongoose")

const newsImgModel = mongoose.Schema({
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

module.exports = mongoose.model('newsImg', newsImgModel)