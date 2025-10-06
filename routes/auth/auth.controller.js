const authService = require("./auth.service");
const jwtService = require("../../helpers/jwt.helper");
const cookieService = require("../../helpers/cookie.helper");
const { status } = require("http-status");
const log = require("../../logger");
const {
    createSuccessResponse,
    createErrorResponse
} = require("../../helpers/response.helper");

class AuthController {
    async register(req, res) {
        try {
            const data = await authService.register(req.body);
            return res.status(status.CREATED).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async login(req, res) {
        try {
            const data = await authService.login(req.body);
            const tokens = await jwtService.genToken({
                id: data.id,
                email: data.email,
                roleId: data.roleId,
                // Use a default role code for all users
                roleCode: "user"
            });

            cookieService.updateAuthCookies({ res, tokens });

            return res.status(status.OK).send(
                createSuccessResponse({ data: { user: data, tokens } })
            );
        } catch (error) {
            log.error(error);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async initiatePasswordReset(req, res) {
        try {
            const data = await authService.initiatePasswordReset(req.body);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async validateResetToken(req, res) {
        try {
            const data = await authService.validateResetToken(req.body);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async completePasswordReset(req, res) {
        try {
            const data = await authService.completePasswordReset(req.body);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async generatePasswordHash(req, res) {
        try {
            const data = await authService.generatePasswordHash(req.params);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async comparePasswordHash(req, res) {
        try {
            const data = await authService.comparePasswordHash(req.body);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async getUserById(req, res) {
        try {
            const data = await authService.getUserById(req.params);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async generateToken(req, res) {
        try {
            const data = await jwtService.genToken(req.body);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }
}

module.exports = new AuthController();
