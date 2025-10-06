const Joi = require("joi");

module.exports = {
    getById: {
        params: Joi.object().keys({
            id: Joi.string().uuid().required()
        })
    },

    getAll: {
        query: Joi.object().keys({
            limit: Joi.number().optional(),
            offset: Joi.number().optional(),
            id: Joi.string().uuid().optional(),
            deviceId: Joi.string().optional(),
            deviceName: Joi.string().optional(),
            manufacturer: Joi.string().optional(),
            model: Joi.string().optional(),
            imei: Joi.string().optional(),
            iccid: Joi.string().optional(),
            firmwareVersion: Joi.string().optional(),
            shipmentName: Joi.string().optional(),
            shipmentNumber: Joi.string().optional(),
            source: Joi.string().optional(), // Changed from origin to match devices table
            destination: Joi.string().optional(),
            shipmentStatus: Joi.string().valid("CREATED", "IN_TRANSIT", "DELIVERED").optional(),
            active: Joi.number().valid(0, 1).optional(),
            orderByKey: Joi.string().optional(),
            orderByValue: Joi.string().valid("asc", "desc").optional()
        })
    },

    add: {
        body: Joi.object().keys({
            deviceId: Joi.string().required(),
            deviceName: Joi.string().optional(),
            manufacturer: Joi.string().default("GPS_TRACKER"), // Aligned with devices table default
            model: Joi.string().optional(),
            imei: Joi.string().optional(),
            iccid: Joi.string().optional(),
            firmwareVersion: Joi.string().optional(),
            deviceType: Joi.string().optional(), // Added to match devices table
            workModel: Joi.number().integer().optional(), // Added to match devices table
            shipmentName: Joi.string().optional(),
            shipmentNumber: Joi.string().optional(),
            source: Joi.string().optional(), // Changed from origin to match devices table
            destination: Joi.string().optional(),
            shipmentStatus: Joi.string().valid("CREATED", "IN_TRANSIT", "DELIVERED").default("CREATED"),
            lastLatitude: Joi.number().optional(), // Added to match devices table
            lastLongitude: Joi.number().optional(), // Added to match devices table
            lastUpdate: Joi.string().isoDate().optional(), // Added to match devices table
            active: Joi.number().valid(0, 1).default(1),
            mass: Joi.number().optional(),
            massUnit: Joi.string().valid("kg", "g", "lb").default("kg").optional(),
            forceThreshold: Joi.number().optional(),
            forceUnit: Joi.string().valid("N", "kgf").default("N").optional()
        })
    },

    patch: {
        params: Joi.object().keys({
            id: Joi.string().uuid().required()
        }),
        body: Joi.object().keys({
            deviceId: Joi.string().optional(),
            deviceName: Joi.string().optional(),
            manufacturer: Joi.string().optional(),
            model: Joi.string().optional(),
            imei: Joi.string().optional(),
            iccid: Joi.string().optional(),
            firmwareVersion: Joi.string().optional(),
            deviceType: Joi.string().optional(), // Added to match devices table
            workModel: Joi.number().integer().optional(), // Added to match devices table
            shipmentName: Joi.string().optional(),
            shipmentNumber: Joi.string().optional(),
            source: Joi.string().optional(), // Changed from origin to match devices table
            destination: Joi.string().optional(),
            shipmentStatus: Joi.string().valid("CREATED", "IN_TRANSIT", "DELIVERED").optional(),
            lastLatitude: Joi.number().optional(), // Added to match devices table
            lastLongitude: Joi.number().optional(), // Added to match devices table
            lastUpdate: Joi.string().isoDate().optional(), // Added to match devices table
            active: Joi.number().valid(0, 1).optional(),
            mass: Joi.number().optional(),
            massUnit: Joi.string().valid("kg", "g", "lb").default("kg").optional(),
            forceThreshold: Joi.number().optional(),
            forceUnit: Joi.string().valid("N", "kgf").default("N").optional()
        }).min(1)
    },

    delete: {
        params: Joi.object().keys({
            id: Joi.string().uuid().required()
        })
    },

    getDeviceAlarms: {
        query: Joi.object().keys({
            alarmType: Joi.string().optional(),
            limit: Joi.number().optional(),
            offset: Joi.number().optional(),
            orderByKey: Joi.string().optional(),
            orderByValue: Joi.string().valid("asc", "desc").optional(),
            timeRange: Joi.string().valid("1h", "4h", "12h", "24h").optional()
        })
    }
};
