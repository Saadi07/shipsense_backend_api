const Joi = require("joi");
const regexps = require("../regexps");

const schemas = {
    usersSignup: {
        body: Joi.object().keys({
            fullName: Joi.string().optional(),
            email: Joi.string().regex(regexps.emailRegex.regex)
                .error(new Error(regexps.emailRegex.message)).required(),
            password: Joi.string().regex(regexps.passwordRegex.regex)
                .error(new Error(regexps.passwordRegex.message)).required(),
            roleCode: Joi.string().required()
        })
    },

    login: {
        body: Joi.object().keys({
            email: Joi.string().required(),
            password: Joi.string().required()
        })
    },

    reqResetPassword: {
        body: Joi.object().keys({
            email: Joi.string().regex(regexps.emailRegex.regex)
                .error(new Error(regexps.emailRegex.message)).required()
        })
    },

    resetPassword: {
        body: Joi.object().keys({
            token: Joi.string().required(),
            email: Joi.string().required(),
            password: Joi.string().regex(regexps.passwordRegex.regex)
                .error(new Error(regexps.passwordRegex.message)).required()
        })
    },

    verifyResetPasswordOtp: {
        body: Joi.object().keys({
            email: Joi.string().required(),
            token: Joi.string().required()
        })
    },

    genToken: {
        body: Joi.object().keys({
            refreshToken: Joi.string().required()
        })
    },

    getPasswordHash: {
        params: Joi.object().keys({
            password: Joi.string().required()
        })
    },

    matchPasswordHash: {
        body: Joi.object().keys({
            password: Joi.string().required(),
            hashPassword: Joi.string().required()
        })
    },

    getById: {
        params: Joi.object().keys({
            id: Joi.string().uuid().required()
        })
    },

    updatePushToken: {
        params: Joi.object().keys({
            id: Joi.string().uuid().required()
        }),
        body: Joi.object().keys({
            pushToken: Joi.string().required()
        })
    }
};

module.exports = schemas;
