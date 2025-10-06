const bcrypt = require("bcryptjs");
const { status } = require("http-status");
const { User } = require("../../models/");
const ApiError = require("../../errors");
const ServiceHelpers = require("../../helpers/service.helper");

const PASSWORD_HASH_SALT = parseInt(process.env.PASSWORD_HASH_SALT) || 10;
const { LIMIT = 10, OFFSET = 0 } = process.env;

class UserService {
    static PROTECTED_ROLE = "Super Admin";

    async getById(payload) {
        const user = await ServiceHelpers.findByFilterOrThrow(
            User,
            payload,
            "User"
        );
        return ServiceHelpers.sanitizeUser(user);
    }

    async getAll({
        limit = parseInt(LIMIT),
        offset = parseInt(OFFSET),
        fullName,
        orderByKey = "fullName",
        orderByValue = "asc",
        ...filters
    } = {}) {
        const paginationParams = ServiceHelpers.validatePaginationParams({
            limit,
            offset,
            orderByKey,
            orderByValue
        });

        const baseQuery = User.query()
            .orderBy(orderByKey, orderByValue)
            .where(filters);

        ServiceHelpers.addSearchFilter(baseQuery, "fullName", fullName, "start");

        return ServiceHelpers.getPaginatedResults(baseQuery, {
            ...paginationParams,
            sanitizeFields: ["password", "resetToken"]
        });
    }

    async add(payload) {
        const { email, password } = payload;

        const existingUser = await User.query().where({ email }).select("id").first();

        if (existingUser) {
            throw new ApiError(status.CONFLICT, "User already exists with this email.");
        }

        const hashedPassword = await bcrypt.hash(password, PASSWORD_HASH_SALT);
        const newUser = await User.query().insert({
            ...payload,
            password: hashedPassword,
            // Set default role ID
            roleId: 1
        });

        return ServiceHelpers.sanitizeUser(newUser);
    }

    async patch({ id, ...updateData }) {
        const user = await ServiceHelpers.findByIdOrThrow(User, id, "User");

        if (updateData.email && updateData.email !== user.email) {
            const emailInUse = await ServiceHelpers.isEmailInUse(
                User,
                updateData.email,
                id
            );
            if (emailInUse) {
                throw new ApiError(status.CONFLICT, "Email already in use.");
            }
        }

        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, PASSWORD_HASH_SALT);
        }

        const affectedRows = await User.query()
            .findById(id)
            .patch(updateData);

        if (affectedRows === 0) {
            throw new ApiError(status.NOT_MODIFIED, "No changes made to the permission.");
        }

        return this.getById({ id });
    }

    async delete({ id }) {
        // Simplified delete without role protection
        return ServiceHelpers.deleteById(User, id, "User");
    }
}

module.exports = new UserService();
