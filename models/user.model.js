const { Model } = require("objection");

class User extends Model {
    static get tableName() {
        return "users";
    }

    static get idColumn() {
        return "id";
    }

    static get relationMappings() {
        const Role = require("./role.model");

        return {
            role: {
                relation: Model.BelongsToOneRelation,
                modelClass: Role,
                join: {
                    from: "users.roleId",
                    to: "roles.id"
                }
            }
        };
    }
}

module.exports = User;
