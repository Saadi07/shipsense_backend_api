const jwt = require("jsonwebtoken");
const log = require("../logger");
const { line } = require("./app.helper");
const ApiError = require("../errors");
const { status } = require("http-status");

const {
    ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET,
    RESET_TOKEN_SECRET,
    ACCESS_TOKEN_LIFE,
    REFRESH_TOKEN_LIFE
} = process.env;

class service {
    async genTokenByRefreshToken(payload) {
        const { refreshToken } = payload;

        const { iat, exp, ...decodedPayload } = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
        const accessToken = jwt.sign(decodedPayload, ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_TOKEN_LIFE });

        return { accessToken, refreshToken, ...decodedPayload };
    }

    async genToken(payload) {
        const accessToken = jwt.sign(payload, ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_TOKEN_LIFE });
        const refreshToken = jwt.sign(payload, REFRESH_TOKEN_SECRET, { expiresIn: REFRESH_TOKEN_LIFE });

        return { accessToken, refreshToken };
    }

    genResetToken(payload) {
        const token = jwt.sign(payload, RESET_TOKEN_SECRET);
        return token;
    }

    validateResetToken(payload) {
        try {
            return jwt.verify(payload, RESET_TOKEN_SECRET);
        } catch (error) {
            const responseMessage = "Invalid reset token.";
            log(line().str, responseMessage, error.message);
            throw new ApiError(status.UNAUTHORIZED, responseMessage);
        }
    }
}

module.exports = new service();
