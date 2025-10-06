const Joi = require("joi");
const { status } = require("http-status");
const appHelper = require("../helpers/app.helper");
const ApiError = require("../errors");

const validate = (schema) => (req, res, next) => {
    const validSchema = appHelper.pick(schema, ["params", "query", "body"]);
    const object = appHelper.pick(req, Object.keys(validSchema));
    const { value, error } = Joi.compile(validSchema)
        .prefs({ errors: { label: "key" }, abortEarly: false })
        .validate(object);

    if (error) {
        const errorMessage = error.details.map((details) => details.message).join(", ");
        return next(new ApiError(status.BAD_REQUEST, errorMessage));
    }
    Object.assign(req, value);
    return next();
};

module.exports = validate;
