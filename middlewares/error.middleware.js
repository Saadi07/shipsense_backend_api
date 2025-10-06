const log = require("../logger");

function middleware() {
    return (error, req, res, next) => {
        log.debug(error, `error handling middleware: ${error.message}`);
        log.error(`error handling middleware: ${error.message}`);
        const message = error.nativeError ? error.nativeError.sqlMessage : error.message;
        res.status(error.statusCode || 500).json({
            success: false,
            message,
            data: error.data || null
        });
    };
}

module.exports = middleware;
