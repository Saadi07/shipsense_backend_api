const { Model } = require("objection");

class Role extends Model {
    static get tableName() {
        return "roles";
    }

    static get idColumn() {
        return "id";
    }

    static get relationMappings() {
        const User = require("./user.model");

        return {
            users: {
                relation: Model.HasManyRelation,
                modelClass: User,
                join: {
                    from: "roles.id",
                    to: "users.roleId"
                }
            }
        };
    }
}

module.exports = Role;
