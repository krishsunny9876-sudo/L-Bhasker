const mongoose = require("mongoose")

const registerRequestModel = mongoose.Schema({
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
    status: {
        type: String,
        enum: ['pending', 'accepted'],
        default: 'pending'
    },
    key: {
        type: Number,
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})

registerRequestModel.index(
    { createdAt: 1 },
    {
        expireAfterSeconds: 60 * 60,
        partialFilterExpression: {
            status: "pending"
        }
    }
);


module.exports = mongoose.model('registerRequest', registerRequestModel)