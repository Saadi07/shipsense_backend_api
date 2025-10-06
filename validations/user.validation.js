const Joi = require("joi");

module.exports = {
    getById: {
        params: Joi.object().keys({
            id: Joi.string().uuid().required()
        })
    },

    getAll: {
        query: Joi.object().keys({
            limit: Joi.number().optional(),
            offset: Joi.number().optional(),
            id: Joi.string().uuid().optional(),
            roleId: Joi.string().uuid().optional(),
            fullName: Joi.string().optional(),
            email: Joi.string().email().optional(),
            msisdn: Joi.string().optional(),
            orderByKey: Joi.string().optional(),
            orderByValue: Joi.string().valid("asc", "desc").optional(),
            active: Joi.number().valid(0, 1).optional()
        })
    },

    updateProfileImage: {
        body: Joi.object().keys({
            id: Joi.string().uuid().required()
        })
    },

    add: {
        body: Joi.object().keys({
            id: Joi.string().uuid().optional(),
            roleId: Joi.string().uuid().required(),
            clientId: Joi.string().uuid().required(),
            fullName: Joi.string().optional(),
            msisdn: Joi.string().required(),
            email: Joi.string().email().required(),
            password: Joi.string().required(),
            active: Joi.number().valid(0, 1).optional()
        })
    },

    patch: {
        params: Joi.object().keys({
            id: Joi.string().uuid().required()
        }),
        body: Joi.object().keys({
            clientId: Joi.string().uuid().optional(),
            roleId: Joi.string().uuid().optional(),
            fullName: Joi.string().optional(),
            msisdn: Joi.string().optional(),
            email: Joi.string().email().optional(),
            password: Joi.string().optional(),
            active: Joi.number().valid(0, 1).optional()
        }).min(1)
    },

    deleteUser: {
        params: Joi.object().keys({
            id: Joi.string().uuid().required()
        })
    }
};
