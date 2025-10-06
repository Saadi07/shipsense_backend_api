class service {
    createSuccessResponse(payload) {
        const { message, data } = payload || {};
        return {
            success: true,
            message: message || "Success",
            data: data || {}
        };
    }

    createErrorResponse(payload) {
        const { message } = payload || {};
        return {
            success: false,
            message: message || "Failure"
        };
    }
}

module.exports = new service();
