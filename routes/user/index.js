const express = require("express");
const router = express.Router();
const userController = require("./user.controller");
const authenticated = require("../../middlewares/authentication.middleware");
const fileHandler = require("../../middlewares/fileHandler.middleware");

router.get("/", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Users']
        #swagger.parameters['limit']     = { in: 'query', type: "number" }
        #swagger.parameters['offset']    = { in: 'query', type: "number" }
        #swagger.parameters['id']        = { in: 'query', type: "string" }
        #swagger.parameters['roleId']    = { in: 'query', type: "string" }
        #swagger.parameters['fullName']  = { in: 'query', type: "string" }
        #swagger.parameters['email']     = { in: 'query', type: "string" }
        #swagger.parameters['msisdn']    = { in: 'query', type: "string" }
        #swagger.parameters['active']    = { in: 'query', type: "number" }
        #swagger.parameters['orderByKey']    = { in: 'query', type: "string" }
        #swagger.parameters['orderByValue']  = { in: 'query', type: "string" }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-array' } } }
        }
    */
    userController.getAll(req, res);
});

router.patch("/profile-image", authenticated(), fileHandler("images/profiles/", "profileImage"), async function (req, res, next) {
    /*
        #swagger.tags = ['Users']
        #swagger.requestBody = {
            required: true,
            "@content": { "multipart/form-data": { schema: { type: "object", properties: {
                profileImage: {
                    type: "string",
                    format: "binary"
                } }, required: [ "profileImage" ] } }
            }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    userController.updateProfileImage(req, res);
});

router.post("/", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Users']
        #swagger.requestBody = {
            required: true,
            content: { "application/json": { schema: { $ref: "#/definitions/add-users" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    userController.add(req, res);
});

router.patch("/:id", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Users']
        #swagger.requestBody = {
            required: true,
            content: { "application/json": { schema: { $ref: "#/definitions/patch-users" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    userController.patch(req, res);
});

router.delete("/:id", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Users']
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    userController.delete(req, res);
});

router.get("/:id", authenticated(), async function (req, res, next) {
    /*
        #swagger.tags = ['Users']
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    userController.getById(req, res);
});

module.exports = router;
