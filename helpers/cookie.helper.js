const { HTTP_SECURE_MODE_ENABLED } = process.env;
class service {
    updateResponseCookies({ res, key, value }) {
        let sameSite = "lax";
        let secure = false;
        if (HTTP_SECURE_MODE_ENABLED === "yes") {
            sameSite = "None";
            secure = true;
        }
        res.cookie(key, value, { httpOnly: true, sameSite, secure });
    }

    updateAuthCookies({ res, tokens }) {
        this.updateResponseCookies({ res, key: "accessToken", value: tokens.accessToken });
        this.updateResponseCookies({ res, key: "refreshToken", value: tokens.refreshToken });
    }

    clearAuthCookies({ res }) {
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");
    }
}

module.exports = new service();
