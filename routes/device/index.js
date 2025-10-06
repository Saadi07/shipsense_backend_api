const express = require("express");
const router = express.Router();
const deviceController = require("./device.controller");
const authenticated = require("../../middlewares/authentication.middleware");
const validate = require("../../middlewares/validate.middleware");
const deviceValidation = require("../../validations/device.validation");

router.get("/", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Devices']
        #swagger.parameters['limit']           = { in: 'query', type: "number" }
        #swagger.parameters['offset']          = { in: 'query', type: "number" }
        #swagger.parameters['id']              = { in: 'query', type: "string" }
        #swagger.parameters['deviceId']        = { in: 'query', type: "string" }
        #swagger.parameters['deviceName']      = { in: 'query', type: "string" }
        #swagger.parameters['manufacturer']    = { in: 'query', type: "string" }
        #swagger.parameters['model']           = { in: 'query', type: "string" }
        #swagger.parameters['imei']            = { in: 'query', type: "string" }
        #swagger.parameters['shipmentName']    = { in: 'query', type: "string" }
        #swagger.parameters['shipmentNumber']  = { in: 'query', type: "string" }
        #swagger.parameters['shipmentStatus']  = { in: 'query', type: "string" }
        #swagger.parameters['deviceStatus']    = { in: 'query', type: "string" }
        #swagger.parameters['active']          = { in: 'query', type: "number" }
        #swagger.parameters['orderByKey']      = { in: 'query', type: "string" }
        #swagger.parameters['orderByValue']    = { in: 'query', type: "string" }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-array' } } }
        }
    */
    deviceController.getAll(req, res);
});

router.post("/", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Devices']
        #swagger.requestBody = {
            required: true,
            content: { "application/json": { schema: { $ref: "#/definitions/add-device" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    deviceController.add(req, res);
});

router.patch("/:id", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Devices']
        #swagger.requestBody = {
            required: true,
            content: { "application/json": { schema: { $ref: "#/definitions/patch-device" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    deviceController.patch(req, res);
});

router.delete("/:id", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Devices']
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    deviceController.delete(req, res);
});

router.get("/:id", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Devices']
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    deviceController.getById(req, res);
});

router.get("/:deviceId/sensor-data", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Devices']
        #swagger.parameters['deviceId'] = { in: 'path', type: "string", required: true }
        #swagger.parameters['start'] = { in: 'query', type: "string", description: "Start date filter (ISO format, e.g., 2025-01-01T00:00:00Z)" }
        #swagger.parameters['end'] = { in: 'query', type: "string", description: "End date filter (ISO format, e.g., 2025-01-01T23:59:59Z)" }
        #swagger.parameters['limit'] = { in: 'query', type: "number" }
        #swagger.parameters['offset'] = { in: 'query', type: "number" }
        #swagger.parameters['orderByKey'] = { in: 'query', type: "string" }
        #swagger.parameters['orderByValue'] = { in: 'query', type: "string" }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-array' } } }
        }
    */
    deviceController.getSensorData(req, res);
});

router.get("/:deviceId/alarms", authenticated(), validate(deviceValidation.getDeviceAlarms), async function (req, res, next) {
    /*
        #swagger.tags = ['Devices']
        #swagger.parameters['deviceId'] = { in: 'path', type: "string", required: true }
        #swagger.parameters['alarmType'] = { in: 'query', type: "string", description: "Optional alarm type filter" }
        #swagger.parameters['timeRange'] = { in: 'query', type: "string", enum: ["1h", "4h", "12h", "24h"], description: "Optional time range filter for alarms (e.g., 1h, 4h, 12h, 24h)" }
        #swagger.parameters['limit'] = { in: 'query', type: "number" }
        #swagger.parameters['offset'] = { in: 'query', type: "number" }
        #swagger.parameters['orderByKey'] = { in: 'query', type: "string" }
        #swagger.parameters['orderByValue'] = { in: 'query', type: "string" }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-array' } } }
        }
    */
    deviceController.getDeviceAlarms(req, res);
});

module.exports = router;
