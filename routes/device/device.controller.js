const deviceService = require("./device.service");
const { status } = require("http-status");
const log = require("../../logger");
const {
    createSuccessResponse,
    createErrorResponse
} = require("../../helpers/response.helper");

class DeviceController {
    async getById(req, res) {
        try {
            const data = await deviceService.getById(req.params);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `DeviceController [getById] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async getAll(req, res) {
        try {
            const data = await deviceService.getAll(req.query);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `DeviceController [getAll] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async add(req, res) {
        try {
            const data = await deviceService.add(req.body);
            return res.status(status.CREATED).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `DeviceController [add] Error: ${error.message}`);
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
            const data = await deviceService.patch(payload);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `DeviceController [patch] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async delete(req, res) {
        try {
            const data = await deviceService.delete(req.params);
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `DeviceController [delete] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async getSensorData(req, res) {
        try {
            const data = await deviceService.getSensorData({ deviceId: req.params.deviceId, ...req.query });
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `DeviceController [getSensorData] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }

    async getDeviceAlarms(req, res) {
        try {
            const data = await deviceService.getDeviceAlarms({ deviceId: req.params.deviceId, ...req.query });
            return res.status(status.OK).send(
                createSuccessResponse({ data })
            );
        } catch (error) {
            log.error(error, `DeviceController [getDeviceAlarms] Error: ${error.message}`);
            return res.status(error.statusCode || status.INTERNAL_SERVER_ERROR).send(
                createErrorResponse({ message: error.message })
            );
        }
    }
}

module.exports = new DeviceController();
