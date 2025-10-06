const { Model } = require("objection");

class DeviceAlarm extends Model {
    static get tableName() {
        return "device_alarms";
    }

    static get idColumn() {
        return "id";
    }

    static get relationMappings() {
        const SensorData = require("./sensorData.model");
        const Device = require("./device.model");

        return {
            sensorData: {
                relation: Model.BelongsToOneRelation,
                modelClass: SensorData,
                join: {
                    from: ["deviceAlarms.sensorDataId", "deviceAlarms.recvTime"],
                    to: ["sensorData.id", "sensorData.recvTime"]
                }
            },
            device: {
                relation: Model.BelongsToOneRelation,
                modelClass: Device,
                join: {
                    from: "deviceAlarms.deviceId",
                    to: "devices.deviceId"
                }
            }
        };
    }
}

module.exports = DeviceAlarm;
