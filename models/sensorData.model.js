const { Model } = require("objection");

class SensorData extends Model {
    static get tableName() {
        return "sensor_data";
    }

    static get idColumn() {
        return "id";
    }

    static get relationMappings() {
        const Device = require("./device.model");

        return {
            device: {
                relation: Model.BelongsToOneRelation,
                modelClass: Device,
                join: {
                    from: "sensorData.deviceId",
                    to: "devices.deviceId"
                }
            }
        };
    }
}

module.exports = SensorData;
