const Joi = require("joi")

const registerSchema = Joi.object({
    username: Joi.string()
        .min(3)
        .required(),

    email: Joi.string()
        .email()
        .required(),

    password: Joi.string()
        .min(6)
        .required()
});

const newsSchema = Joi.object({
    title: Joi.string().trim().min(3).max(150).required(),
    desc: Joi.string().trim().allow("").max(2000).optional()
});

const loginSchema = Joi.object({
    email: Joi.string()
        .email()
        .required(),

    password: Joi.string()
        .min(6)
        .required()
});

module.exports = { registerSchema, loginSchema,newsSchema }