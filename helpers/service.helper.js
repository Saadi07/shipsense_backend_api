const { status } = require("http-status");
const ApiError = require("../errors");

class ServiceHelpers {
    static sanitizeUser(user, fieldsToRemove = ["password", "resetToken"]) {
        if (!user) return null;

        const sanitized = { ...user };
        fieldsToRemove.forEach(field => {
            delete sanitized[field];
        });
        return sanitized;
    }

    static sanitizeObject(obj, fieldsToRemove = []) {
        if (!obj) return null;

        const sanitized = { ...obj };
        fieldsToRemove.forEach(field => {
            delete sanitized[field];
        });
        return sanitized;
    }

    static async getPaginatedResults(query, {
        limit,
        offset,
        sanitizeFields = []
    }) {
        if (limit > 100) {
            throw new ApiError(status.BAD_REQUEST, "Limit cannot exceed 100 records");
        }

        const [rows, count] = await Promise.all([
            query.clone().limit(limit).offset(offset),
            query.resultSize()
        ]);

        return {
            rows: rows.map(row => this.sanitizeObject(row, sanitizeFields)),
            count,
            pagination: {
                limit,
                offset,
                total: count,
                hasMore: offset + limit < count
            }
        };
    }

    static async findByIdOrThrow(model, id, entityName = "Entity") {
        const entity = await model.query().findById(id);
        if (!entity) {
            throw new ApiError(status.NOT_FOUND, `${entityName} not found.`);
        }
        return entity;
    }

    static async findByFilterOrThrow(model, filter, entityName = "Entity") {
        const entity = await model.query().where(filter).first();
        if (!entity) {
            throw new ApiError(status.NOT_FOUND, `${entityName} not found.`);
        }
        return entity;
    }

    static async isEmailInUse(model, email, excludeId = null) {
        const query = model.query().where("email", email);
        if (excludeId) {
            query.whereNot("id", excludeId);
        }
        const existingEntity = await query.select("id").first();
        return !!existingEntity;
    }

    static validatePaginationParams({
        limit = 10,
        offset = 0,
        orderByKey = "id",
        orderByValue = "asc"
    }) {
        return {
            limit: parseInt(limit),
            offset: parseInt(offset),
            orderByKey,
            orderByValue: orderByValue.toLowerCase() === "desc" ? "desc" : "asc"
        };
    }

    static addSearchFilter(query, field, searchTerm, matchType = "start") {
        if (!searchTerm) return query;

        const patterns = {
            start: `${searchTerm}%`,
            end: `%${searchTerm}`,
            contains: `%${searchTerm}%`
        };

        return query.whereILike(field, patterns[matchType] || patterns.start);
    }

    static async deleteById(model, id, entityName = "Entity") {
        const entity = await this.findByIdOrThrow(model, id, entityName);

        const affectedRows = await model.query().deleteById(id);
        if (affectedRows === 0) {
            throw new ApiError(status.NOT_FOUND, `${entityName} not found or already deleted.`);
        }

        return {
            message: `${entityName} deleted successfully`,
            id
        };
    }

    static async isFieldInUse(model, field, value, excludeId = null) {
        const query = model.query().where(field, value);
        if (excludeId) {
            query.whereNot("id", excludeId);
        }
        const existingEntity = await query.select("id").first();
        return !!existingEntity;
    }

    static validateProtectedEntity(entity, protectedValue, fieldName = "title", action = "modify", entityName = "Entity") {
        if (entity?.[fieldName] === protectedValue) {
            throw new ApiError(status.BAD_REQUEST, `Cannot ${action} ${entityName} with ${fieldName} '${protectedValue}'.`);
        }
    }

    static validateProtectedValue(value, protectedValue, fieldName = "title", action = "assign") {
        if (value === protectedValue) {
            throw new ApiError(status.BAD_REQUEST, `Cannot ${action} ${fieldName} '${protectedValue}'.`);
        }
    }

    static async findWithRelationsOrThrow(model, id, relations, entityName = "Entity") {
        const entity = await model.query()
            .findById(id)
            .withGraphFetched(relations);

        if (!entity) {
            throw new ApiError(status.NOT_FOUND, `${entityName} not found.`);
        }
        return entity;
    }

    static validateNoRelations(entity, relationField, entityName = "Entity") {
        if (entity[relationField]?.length > 0) {
            throw new ApiError(
                status.BAD_REQUEST,
                `Cannot delete ${entityName} with existing ${relationField.replace(/([A-Z])/g, " $1").toLowerCase()}.`
            );
        }
    }

    static async findOrCreate(model, whereClause, createData, updateData = null) {
        let entity = await model.query().where(whereClause).first();

        if (!entity) {
            entity = await model.query().insertAndFetch(createData);
        } else if (updateData) {
            const needsUpdate = Object.keys(updateData).some(key => entity[key] !== updateData[key]);
            if (needsUpdate) {
                entity = await entity.$query().patchAndFetch(updateData);
            }
        }

        return entity;
    }

    static async processRoutes(router, processCallback) {
        const routePromises = [];

        const extractRoutes = (layer, basePath = "") => {
            if (layer.route) {
                const routePath = basePath + layer.route.path;
                const methods = Object.keys(layer.route.methods);

                methods.forEach(method => {
                    const cleanPath = routePath.replace(/\/+$/, "") || "/";
                    routePromises.push(processCallback(method.toLowerCase(), cleanPath));
                });
            } else if (layer.name === "router" && layer.handle.stack) {
                let newBasePath = basePath;

                if (layer.regexp && layer.regexp.source) {
                    const match = layer.regexp.source.match(/^\^\\?\/?(.+?)\\\//);
                    if (match && match[1]) {
                        const mountPath = match[1].replace(/\\\//g, "/");
                        newBasePath = basePath + "/" + mountPath;
                    }
                }

                layer.handle.stack.forEach(nestedLayer => {
                    extractRoutes(nestedLayer, newBasePath);
                });
            }
        };

        router.stack.forEach(layer => {
            extractRoutes(layer);
        });

        await Promise.all(routePromises);
    }
}

module.exports = ServiceHelpers;
