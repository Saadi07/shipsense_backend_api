function middleware(router) {
    const filteredRoutes = [];

    for (const t of router.stack) {
        const baseRoute = `${t.regexp}`.match(/\b([\w-]+)\b/)[0];
        for (const s of t.handle.stack) {
            for (const v of Object.keys(s.route.methods)) {
                filteredRoutes.push({
                    method: v,
                    path: `/${baseRoute}${s.route.path}`.replace(/\/$/, "")
                });
            }
        }
    }

    return async (req, res, next) => {
        try {
            res.json(filteredRoutes);
        } catch (error) {
            res.status(200).json({
                success: false,
                message: error.message,
                data: {}
            });
        }
    };
}

module.exports = middleware;
