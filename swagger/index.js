const fs = require("fs");
const path = require("path");
const { permission } = require("process");
const {
    SWAGGER_DOC_VERSION,
    SWAGGER_VERSION,
    SWAGGER_PROJECT_NAME,
    SWAGGER_OUTPUT_FILE,
    API_VERSION
} = process.env;

function resetSwaggerFile() {
    const filePath = path.join(SWAGGER_OUTPUT_FILE);

    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }

    fs.writeFileSync(filePath, JSON.stringify({}, null, 2));
}

resetSwaggerFile();

module.exports = {
    openapi: SWAGGER_VERSION,
    info: {
        title: `${SWAGGER_PROJECT_NAME} API Documentation`,
        version: SWAGGER_DOC_VERSION
    },
    servers: [
        {
            url: `/api/${API_VERSION}`,
            description: `${SWAGGER_PROJECT_NAME} Server`
        }
    ],
    schemes: ["http", "https"],
    consumes: ["application/json"],
    produces: ["application/json"],
    tags: [],
    definitions: {
        "response-object": {
            success: true,
            message: "success",
            data: {}
        },

        "response-array": {
            success: true,
            message: "success",
            data: []
        },

        "auth-login": {
            email: "test@test.com",
            password: "Test@123"
        },

        "auth-login-by-msisdn": {
            msisdn: "923105677890",
            password: "Test@123"
        },

        "auth-req-reset-password": {
            email: "test@test.com"
        },

        "auth-validate-password-otp": {
            email: "test@test.com",
            token: "123456"
        },

        "auth-reset-password": {
            email: "test@test.com",
            token: "123456",
            password: "Test@123"
        },

        "auth-update-push-token": {
            pushToken: "ihiugreaczvcmvmslodrtwg"
        },

        "auth-gen-token": {
            refreshToken: "atgfksgtewpomcbcsfhdixhb"
        },

        "auth-match-password-hash": {
            password: "Test@123",
            hashPassword: "786asdghagyugdwpomcbcsfhdixhb"
        },

        "add-users": {
            fullName: "Test Name",
            msisdn: "923123456789",
            email: "test@test.com",
            password: "Test@123",
            active: 1
        },

        "patch-users": {
            fullName: "Test Name",
            msisdn: "923123456789",
            password: "Test@123",
            active: 1
        },
        "add-device": {
            deviceId: "DEV123456789",
            deviceName: "Tracker-001",
            manufacturer: "GPS_TRACKER",
            model: "GT-100",
            imei: "123456789012345",
            iccid: "8981100022155555555",
            firmwareVersion: "v1.2.3",
            deviceType: "GPS",
            workModel: 1,
            shipmentName: "Shipment-ABC",
            shipmentNumber: "SHIP123456",
            source: "New York, NY",
            destination: "Los Angeles, CA",
            shipmentStatus: "CREATED",
            lastLatitude: 40.7128,
            lastLongitude: -74.0060,
            lastUpdate: "2025-08-15T13:16:47Z",
            active: 1,
            mass: 10.5,
            massUnit: "kg",
            forceThreshold: 120.0,
            forceUnit: "N"
        },
        "patch-device": {
            deviceId: "DEV123456789",
            deviceName: "Tracker-001",
            manufacturer: "GPS_TRACKER",
            model: "GT-100",
            imei: "123456789012345",
            iccid: "8981100022155555555",
            firmwareVersion: "v1.2.3",
            deviceType: "GPS",
            workModel: 1,
            shipmentName: "Shipment-ABC",
            shipmentNumber: "SHIP123456",
            source: "New York, NY",
            destination: "Los Angeles, CA",
            shipmentStatus: "CREATED",
            lastLatitude: 40.7128,
            lastLongitude: -74.0060,
            lastUpdate: "2025-08-15T13:16:47Z",
            active: 1,
            mass: 10.5,
            massUnit: "kg",
            forceThreshold: 120.0,
            forceUnit: "N"
        }
    },
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT"
            },
            basicAuth: {
                type: "http",
                scheme: "basic",
                bearerFormat: "basicAuth"
            }
        }
    },
    security: [
        {
            bearerAuth: [],
            basicAuth: []
        }
    ]
};
