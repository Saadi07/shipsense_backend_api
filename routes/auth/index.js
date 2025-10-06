const express = require("express");
const router = express.Router();
const authController = require("./auth.controller");
const authenticated = require("../../middlewares/authentication.middleware");
const validate = require("../../middlewares/validate.middleware");
const authValidation = require("../../validations/auth.validation");

router.post("/login", validate(authValidation.login), async function (req, res, next) {
    /*
        #swagger.tags = ['Auth']
        #swagger.requestBody = {
            required: true,
            content: { "application/json": { schema: { $ref: "#/definitions/auth-login" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */

    authController.login(req, res);
});

router.post("/initiate-password-reset", validate(authValidation.reqResetPassword), async function (req, res, next) {
    /*
        #swagger.tags = ['Auth']
        #swagger.requestBody = {
            required: true,
            content: { "application/json": { schema: { $ref: "#/definitions/auth-req-reset-password" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */

    authController.initiatePasswordReset(req, res);
});

router.post("/validate-reset-token", validate(authValidation.verifyResetPasswordOtp), async function (req, res, next) {
    /*
        #swagger.tags = ['Auth']
        #swagger.requestBody = {
            required: true,
            content: { "application/json": { schema: { $ref: "#/definitions/auth-validate-password-otp" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    authController.validateResetToken(req, res);
});

router.post("/complete-password-reset", validate(authValidation.resetPassword), async function (req, res, next) {
    /*
        #swagger.tags = ['Auth']
        #swagger.requestBody = {
            required: true,
            content: { "application/json": { schema: { $ref: "#/definitions/auth-reset-password" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    authController.completePasswordReset(req, res);
});

router.get("/user", authenticated(), validate(authValidation.getById), async function (req, res, next) {
    /*
        #swagger.tags = ['Auth']
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    authController.getUserById(req, res);
});

router.post("/gen-token", validate(authValidation.genToken), async function (req, res, next) {
    /*
        #swagger.tags = ['Auth']
        #swagger.requestBody = {
            required: true,
            description: 'Refresh Token',
            content: { "application/json": { schema: { $ref: "#/definitions/auth-gen-token" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    authController.generateToken(req, res);
});

router.get("/gen-password-hash/:password", validate(authValidation.getPasswordHash), async function (req, res, next) {
    /*
        #swagger.tags = ['Auth']
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    authController.generatePasswordHash(req, res);
});

router.post("/compare-password-hash", authenticated(), validate(authValidation.matchPasswordHash), async function (req, res, next) {
    /*
        #swagger.tags = ['Auth']
        #swagger.requestBody = {
            required: true,
            content: { "application/json": { schema: { $ref: "#/definitions/auth-match-password-hash" } } }
        }
        #swagger.responses[200] = {
            content: { "application/json": { schema: { $ref: '#/definitions/response-object' } } }
        }
    */
    authController.comparePasswordHash(req, res);
});

module.exports = router;
