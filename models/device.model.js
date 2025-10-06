const { Model } = require("objection");

class Device extends Model {
    static get tableName() {
        return "devices";
    }

    static get idColumn() {
        return "id";
    }

    static get relationMappings() {
        const SensorData = require("./sensorData.model");

        return {
            sensorData: {
                relation: Model.HasManyRelation,
                modelClass: SensorData,
                join: {
                    from: "devices.deviceId",
                    to: "sensorData.deviceId"
                }
            },
            latestSensorData: {
                relation: Model.HasOneRelation,
                modelClass: SensorData,
                join: {
                    from: "devices.deviceId",
                    to: "sensorData.deviceId"
                },
                modify: (query) => {
                    query.orderBy("recvTime", "desc").limit(1);
                }
            }
        };
    }
}

module.exports = Device;
