const userService = require("./user.service");
const { status } = require("http-status");
const log = require("../../logger");
const {
    createSuccessResponse,
    createErrorResponse
} = require("../../helpers/response.helper");

class UserController {
    async getById(req, res) {
        try {
            const data = await userService.getById(req.params);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `UserController [getById] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async getAll(req, res) {
        try {
            const data = await userService.getAll(req.query);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `UserController [getAll] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async updateProfileImage(req, res) {
        try {
            const payload = {
                id: req.user.authUser.id,
                profileImage: req.files.profileImage[0].filename
            };
            const data = await userService.patch(payload);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `UserController [updateProfileImage] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async add(req, res) {
        try {
            const data = await userService.add(req.body);
            return res.status(status.CREATED).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `UserController [add] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async patch(req, res) {
        try {
            const payload = {
                ...req.params,
                ...req.body
            };
            const data = await userService.patch(payload);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `UserController [patch] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async delete(req, res) {
        try {
            const data = await userService.delete(req.params);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `UserController [delete] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }
}

module.exports = new UserController();
