const jwt = require("jsonwebtoken");
const { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET } = process.env;
const authService = require("../routes/auth/auth.service");
const log = require("../logger");
const { status } = require("http-status");
const ApiError = require("../errors");

class service {
    async checkAuthentication({ authorization }) {
        if (!authorization) {
            const responseMessage = "authorization header is required.";
            log.error(responseMessage);
            throw new ApiError(status.UNAUTHORIZED, responseMessage);
        }

        const [tokenType, tokenHash] = authorization.split(" ");
        if (!["Basic", "Bearer"].includes(tokenType)) {
            const responseMessage = "Invalid token type, it should be 'Basic' or 'Bearer'";
            log.error(responseMessage);
            throw new ApiError(status.UNAUTHORIZED, responseMessage);
        }
        log.info({ tokenType }, "token type");
        if (tokenType == "Bearer") {
            try {
                const decoded = jwt.verify(tokenHash, ACCESS_TOKEN_SECRET);
                return { ...decoded, isServiceAccount: false };
            } catch (error) {
                const responseMessage = "Invalid bearer token.";
                log.error(`${responseMessage} ${error.message}`);
                throw new ApiError(status.UNAUTHORIZED, responseMessage);
            }
        } else {
            try {
                const [username, password] = Buffer.from(tokenHash, "base64").toString("utf8").split(":");
                const serviceAccount = await authService.checkServiceAccount({ username, password });
                return { ...serviceAccount, isServiceAccount: true };
            } catch (error) {
                const responseMessage = "Invalid basic token.";
                log.error(`${responseMessage} ${error.message}`);
                throw new ApiError(status.UNAUTHORIZED, responseMessage);
            }
        }
    }

    async checkPermission({ roleId, routeUrl, routeMethod }) {
        try {
            log.info({ roleId, routeUrl, routeMethod }, "Checking permission");
            // Simplified permission check - always return true for authenticated users
            return true;
        } catch (error) {
            log.error({ error, roleId, routeUrl, routeMethod }, "Error checking permission");
            return null;
        }
    }
}

module.exports = new service();
