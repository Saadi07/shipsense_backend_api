const { RateLimiterMemory } = require("rate-limiter-flexible");

const rateLimiter = new RateLimiterMemory({
    points: 100,
    duration: 1
});

function middleware() {
    return async (req, res, next) => {
        try {
            await rateLimiter.consume(req.ip);
        } catch (error) {
            return res.status(429).json({
                success: false,
                message: "Too Many Requests",
                data: {}
            });
        }

        next();
    };
}

module.exports = middleware;
