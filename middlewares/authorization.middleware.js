const { status } = require("http-status");
const log = require("../logger");

function middleware() {
    return async (req, res, next) => {
        // Simplified authorization middleware
        // Since we're only keeping auth and user functionality,
        // we'll just check if the user is authenticated (which is done in the authentication middleware)
        // and allow access to all authenticated users

        log.info({ userId: req.user.authUser.id }, "authorization middleware");

        // User is already authenticated, so we'll allow access
        next();
    };
}

module.exports = middleware;
