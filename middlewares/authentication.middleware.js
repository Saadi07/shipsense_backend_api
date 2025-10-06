const jwtService = require("../helpers/jwt.helper");
const { checkAuthentication } = require("../helpers/auth.helper");
const log = require("../logger");
const cookieService = require("../helpers/cookie.helper");

const { DEV_MODE_ENABLED, DEV_MODE_USER, DEV_MODE_PASS, HTTP_SECURE_MODE_ENABLED } = process.env;
function middleware() {
    return async (req, res, next) => {
        req.user || (req.user = {});

        if (!req.headers.authorization && DEV_MODE_ENABLED == "yes" && DEV_MODE_USER && DEV_MODE_PASS) {
            const tokenHash = Buffer.from(`${DEV_MODE_USER}:${DEV_MODE_PASS}`).toString("base64");
            req.headers.authorization = `Basic ${tokenHash}`;
        }

        log.info({ headers: req.headers, cookies: req.cookies }, "authentication middleware request received");
        const { accessToken, refreshToken } = req.cookies || {};

        try {
            const authorization = req.headers.authorization || (accessToken ? `Bearer ${accessToken}` : null);
            log.info({ authorization }, "auth token");
            req.user.authUser = await checkAuthentication({ authorization });
            return next();
        } catch (error) {
            log.error(`authentication.middleware [middleware] Error ${error.message}`);
            if (!refreshToken) {
                log.warn("authentication.middleware [middleware] refresh token not found");
                return next(error);
            }
        }

        try {
            log.info({ refreshToken }, "authentication.middleware [middleware] generating new token with refresh token");
            const result = await jwtService.genTokenByRefreshToken({ refreshToken });
            cookieService.updateAuthCookies({ res, tokens: { accessToken: result.accessToken, refreshToken: result.refreshToken } });
            req.user.authUser = result;

            log.info("authentication.middleware [middleware] new token generated with refresh token");
            return next();
        } catch (error) {
            log.warn(`Authentication middleware error on refresh token: ${error.message}`);
            cookieService.clearAuthCookies({ res });
            return next(error);
        }
    };
}

module.exports = middleware;
