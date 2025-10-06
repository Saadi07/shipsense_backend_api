const joi = require("joi");
const log = require("./logger");

const envSchema = joi.object({
    NO_PROXY: joi.string().required(),
    NODE_TLS_REJECT_UNAUTHORIZED: joi.number().valid(0, 1).required(),

    PORT: joi.number().port().required(),
    API_VERSION: joi.string().required(),

    DB_CLIENT: joi.string().required(),
    DB_NAME: joi.string().required(),
    DB_HOST: joi.string().required(),
    DB_PORT: joi.number().port().required(),
    DB_USER: joi.string().required(),
    DB_PASS: joi.string().required(),
    DB_CON_MIN: joi.number().integer().min(1).required(),
    DB_CON_MAX: joi.number().integer().min(1).required(),

    GENERATE_SWAGGER_ENABLED: joi.string().valid("yes", "no").required(),
    SWAGGER_PROJECT_NAME: joi.string().required(),
    SWAGGER_OUTPUT_FILE: joi.string().required(),
    SWAGGER_ENDPOINT_DIR: joi.string().required(),
    SWAGGER_DOC_VERSION: joi.string().required(),
    SWAGGER_VERSION: joi.string().required(),

    ACCESS_TOKEN_SECRET: joi.string().required(),
    REFRESH_TOKEN_SECRET: joi.string().required(),

    ACCESS_TOKEN_LIFE: joi.string().required(),
    REFRESH_TOKEN_LIFE: joi.string().required(),

    HTTP_SECURE_MODE_ENABLED: joi.string().valid("yes", "no").required(),
    DEV_MODE_ENABLED: joi.string().valid("yes", "no").required(),
    DEV_MODE_USER: joi.string().required(),
    DEV_MODE_PASS: joi.string().required(),

    LIMIT: joi.number().integer().min(1).required(),
    OFFSET: joi.number().integer().min(0).required()

}).unknown(true);

function main() {
    const { error } = envSchema.validate(process.env, { abortEarly: false });

    if (error) {
        log.error("Missing or invalid environment variables:");
        error.details.forEach((err) => console.error(`- ${err.message}`));
        process.exit(1);
    }

    log.info("Environment variables validated successfully.");
};

module.exports = main;
