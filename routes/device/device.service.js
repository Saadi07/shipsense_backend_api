const { status } = require("http-status");
const { Device, SensorData, DeviceAlarm } = require("../../models");
const ApiError = require("../../errors");
const ServiceHelpers = require("../../helpers/service.helper");

const { LIMIT = 10, OFFSET = 0 } = process.env;

class DeviceService {
    async getById(payload) {
        const device = await ServiceHelpers.findByFilterOrThrow(
            Device,
            { id: payload.id },
            "Device"
        );

        const latestSensorData = await SensorData.query()
            .where("deviceId", device.deviceId)
            .orderBy("recvTime", "desc")
            .first();

        return {
            device,
            latestSensorData
        };
    }

    async getAll({
        limit = parseInt(LIMIT),
        offset = parseInt(OFFSET),
        deviceName,
        shipmentName,
        orderByKey = "deviceName",
        orderByValue = "asc",
        ...filters
    } = {}) {
        const paginationParams = ServiceHelpers.validatePaginationParams({
            limit,
            offset,
            orderByKey,
            orderByValue
        });

        const mappedFilters = {};
        for (const [key, value] of Object.entries(filters)) {
            const snakeKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
            mappedFilters[snakeKey] = value;
        }

        const baseQuery = Device.query()
            .orderBy(orderByKey, orderByValue)
            .where(mappedFilters);

        ServiceHelpers.addSearchFilter(baseQuery, "deviceName", deviceName, "contains");
        ServiceHelpers.addSearchFilter(baseQuery, "shipmentName", shipmentName, "contains");

        return ServiceHelpers.getPaginatedResults(baseQuery, {
            ...paginationParams,
            sanitizeFields: []
        });
    }

    async add(payload) {
        const { deviceId, imei } = payload;
        const existingDeviceById = await Device.query()
            .where({ device_id: deviceId })
            .select("id")
            .first();

        if (existingDeviceById) {
            throw new ApiError(status.CONFLICT, "Device already exists with this device ID.");
        }

        if (imei) {
            const existingDeviceByImei = await Device.query()
                .where({ imei })
                .select("id")
                .first();

            if (existingDeviceByImei) {
                throw new ApiError(status.CONFLICT, "Device already exists with this IMEI.");
            }
        }

        const mappedPayload = {};
        for (const [key, value] of Object.entries(payload)) {
            const snakeKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
            mappedPayload[snakeKey] = value;
        }

        const newDevice = await Device.query().insertAndFetch(mappedPayload);
        return newDevice;
    }

    async patch({ id, ...updateData }) {
        const device = await ServiceHelpers.findByIdOrThrow(Device, id, "Device");

        if (updateData.deviceId && updateData.deviceId !== device.device_id) {
            const deviceIdInUse = await ServiceHelpers.isFieldInUse(
                Device,
                "deviceId",
                updateData.deviceId,
                id
            );
            if (deviceIdInUse) {
                throw new ApiError(status.CONFLICT, "Device ID already in use.");
            }
        }

        if (updateData.imei && updateData.imei !== device.imei) {
            const imeiInUse = await ServiceHelpers.isFieldInUse(
                Device,
                "imei",
                updateData.imei,
                id
            );
            if (imeiInUse) {
                throw new ApiError(status.CONFLICT, "IMEI already in use.");
            }
        }

        const mappedUpdateData = {};
        for (const [key, value] of Object.entries(updateData)) {
            const snakeKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
            mappedUpdateData[snakeKey] = value;
        }

        const affectedRows = await Device.query()
            .findById(id)
            .patch(mappedUpdateData);

        if (affectedRows === 0) {
            throw new ApiError(status.NOT_MODIFIED, "No changes made to the device.");
        }

        return this.getById({ id });
    }

    async delete({ id }) {
        return ServiceHelpers.deleteById(Device, id, "Device");
    }

    async getSensorData({
        deviceId,
        start,
        end,
        limit = parseInt(LIMIT),
        offset = parseInt(OFFSET),
        orderByKey = "recvTime",
        orderByValue = "asc"
    } = {}) {
        if (!deviceId) {
            throw new ApiError(status.BAD_REQUEST, "Device ID is required.");
        }
        await ServiceHelpers.findByFilterOrThrow(Device, { deviceId }, "Device");

        const paginationParams = ServiceHelpers.validatePaginationParams({
            limit,
            offset,
            orderByKey,
            orderByValue
        });

        const baseQuery = SensorData.query()
            .where("deviceId", deviceId)
            .orderBy(orderByKey, orderByValue);

        if (start) {
            baseQuery.where("recvTime", ">=", start);
        }

        if (end) {
            baseQuery.where("recvTime", "<=", end);
        }

        return ServiceHelpers.getPaginatedResults(baseQuery, {
            ...paginationParams,
            sanitizeFields: []
        });
    }

    async getDeviceAlarms({
        deviceId,
        alarmType,
        timeRange,
        limit = parseInt(LIMIT),
        offset = parseInt(OFFSET),
        orderByKey = "recvTime",
        orderByValue = "desc"
    } = {}) {
        if (!deviceId) {
            throw new ApiError(status.BAD_REQUEST, "Device ID is required.");
        }

        await ServiceHelpers.findByFilterOrThrow(Device, { deviceId }, "Device");

        const paginationParams = ServiceHelpers.validatePaginationParams({
            limit,
            offset,
            orderByKey,
            orderByValue
        });

        const baseQuery = DeviceAlarm.query()
            .where("deviceId", deviceId)
            .orderBy(orderByKey, orderByValue);

        if (alarmType) {
            baseQuery.where("alarmType", alarmType);
        }
        let startDate;
        if (timeRange) {
            const now = new Date();

            switch (timeRange) {
                case "1h":
                    startDate = new Date(now.setHours(now.getHours() - 1));
                    break;
                case "4h":
                    startDate = new Date(now.setHours(now.getHours() - 4));
                    break;
                case "12h":
                    startDate = new Date(now.setHours(now.getHours() - 12));
                    break;
                case "24h":
                    startDate = new Date(now.setHours(now.getHours() - 24));
                    break;
            }
            baseQuery.where("recvTime", ">=", startDate.toISOString());
        }

        // Get paginated results
        const paginatedResults = await ServiceHelpers.getPaginatedResults(baseQuery, {
            ...paginationParams,
            sanitizeFields: []
        });

        // Separate query for alarm counts by type
        const alarmCountsQuery = DeviceAlarm.query()
            .select("alarmType")
            .count("* as count")
            .where("deviceId", deviceId)
            .groupBy("alarmType");

        if (timeRange) {
            alarmCountsQuery.where("recvTime", ">=", startDate.toISOString());
        }

        const alarmCountsRaw = await alarmCountsQuery;

        // Convert array into key-value { alarmType: count }
        const alarmCounts = alarmCountsRaw.reduce((acc, row) => {
            acc[row.alarmType] = parseInt(row.count, 10);
            return acc;
        }, {});

        return {
            ...paginatedResults,
            alarmCounts
        };
    }
}

module.exports = new DeviceService();
