/* eslint-disable indent */
const fs = require("fs");
const path = require("path");

// Configuration
const OUTPUT_DIR = "../models";
const BASE_MODEL_PATH = path.join(OUTPUT_DIR, "baseModel.model.js");

// Create output directory if it doesn't exist
if (fs.existsSync(OUTPUT_DIR)) {
    fs.rmSync(OUTPUT_DIR, { recursive: true });
}

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Create BaseModel file
const baseModelContent = `const { Model } = require('objection');

class BaseModel extends Model {

}

module.exports = BaseModel;
`;

fs.writeFileSync(BASE_MODEL_PATH, baseModelContent);

// Parse SQL schema and extract table information
function parseSchema(sql) {
    const tables = [];
    const tableRegex = /CREATE TABLE (?:IF NOT EXISTS )?"public"."([^"]+)" \(([\s\S]+?)\);/g;
    let tableMatch;

    while ((tableMatch = tableRegex.exec(sql)) !== null) {
        const tableName = tableMatch[1];
        const tableDefinition = tableMatch[2];
        const columns = [];
        const foreignKeys = [];
        const primaryKeys = [];
        const uniqueConstraints = [];

        // Parse columns
        const columnRegex = /"([^"]+)" ([^\n,]+)(?:,|$)/g;
        let columnMatch;
        while ((columnMatch = columnRegex.exec(tableDefinition)) !== null) {
            if (!columnMatch[2].includes("CONSTRAINT")) {
                columns.push({
                    name: columnMatch[1],
                    definition: columnMatch[2],
                    isNullable: columnMatch[2].includes("DEFAULT NULL")
                });
            }
        }

        // Parse primary keys
        const pkRegex = /PRIMARY KEY \(([^)]+)\)/;
        const pkMatch = pkRegex.exec(tableDefinition);
        if (pkMatch) {
            primaryKeys.push(...pkMatch[1].replace(/"/g, "").split(",").map(c => c.trim()));
        }

        // Parse foreign keys
        const fkRegex = /FOREIGN KEY \(([^)]+)\) REFERENCES "public"."([^"]+)" \(([^)]+)\)/g;
        let fkMatch;
        while ((fkMatch = fkRegex.exec(tableDefinition)) !== null) {
            foreignKeys.push({
                columns: fkMatch[1].replace(/"/g, "").split(",").map(c => c.trim()),
                refTable: fkMatch[2],
                refColumns: fkMatch[3].replace(/"/g, "").split(",").map(c => c.trim())
            });
        }

        // Parse unique constraints
        const uniqueRegex = /UNIQUE\(([^)]+)\)/g;
        let uniqueMatch;
        while ((uniqueMatch = uniqueRegex.exec(tableDefinition)) !== null) {
            uniqueConstraints.push(
                uniqueMatch[1].replace(/"/g, "").split(",").map(c => c.trim())
            );
        }

        tables.push({
            name: tableName,
            foreignKeys,
            primaryKeys
        });
    }
    console.log(JSON.stringify(tables));
    return tables;
}

// Generate relationship mappings
function generateRelationMappings(table, allTables) {
    const relations = {};

    table.foreignKeys.forEach(fk => {
        const refTable = allTables.find(t => t.name === fk.refTable);
        if (!refTable) return;

        const relationName = toCamelCase(fk.refTable);
        const isCompositeKey = fk.columns.length > 1;

        relations[singularize(relationName)] = {
            relation: "#Model.BelongsToOneRelation#",
            modelClass: `#require('./${toCamelCase(fk.refTable)}.model')#`,
            join: isCompositeKey
                ? {
                    from: fk.columns.map(c => `${table.name}.${toCamelCase(c)}`),
                    to: fk.refColumns.map(c => `${fk.refTable}.${toCamelCase(c)}`)
                }
                : {
                    from: `${table.name}.${toCamelCase(fk.columns[0])}`,
                    to: `${fk.refTable}.${toCamelCase(fk.refColumns[0])}`
                }
        };
    });

    // Handle hasMany relations (other tables referencing this table)
    allTables.forEach(otherTable => {
        if (otherTable.name === table.name) return;

        otherTable.foreignKeys.forEach(fk => {
            if (fk.refTable === table.name) {
                const relationName = `${toCamelCase(otherTable.name)}`;
                relations[relationName] = {
                    relation: "#Model.HasManyRelation#",
                    modelClass: `#require('./${toCamelCase(otherTable.name)}.model')#`,
                    join: {
                        from: `${table.name}.${toCamelCase(table.primaryKeys[0] || "id")}`,
                        to: `${otherTable.name}.${toCamelCase(fk.columns[0])}`
                    }
                };
            }
        });
    });

    return relations;
}

function singularize(word) {
    const endings = {
        ves: "fe",
        ies: "y",
        i: "us",
        zes: "ze",
        ses: "s",
        es: "e",
        s: ""
    };
    return word.replace(
        new RegExp(`(${Object.keys(endings).join("|")})$`),
        r => endings[r]
    );
}

// Helper functions
function toPascalCase(str) {
    return str.split("_")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join("");
}

function toCamelCase(str) {
    const pascal = toPascalCase(str);
    return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

// Generate model file content
function generateModelContent(table, allTables) {
    const className = toPascalCase(table.name);
    const relations = generateRelationMappings(table, allTables);

    const relationMappings = Object.keys(relations).length > 0
        ? `static get relationMappings() {
    return ${JSON.stringify(relations, null, 4)
            .replace(/"([^"]+)":/g, "$1:")
            .replace(/"relation":/g, "relation:")
            .replace(/"modelClass":/g, "modelClass:")
            .replace(/"join":/g, "join:")
            .replace(/"from":/g, "from:")
            .replace(/"to":/g, "to:")
            .replace(/"#/g, "")
            .replace(/#"/g, "")
            .replace(/"through":/g, "through:")};
  }`
        : "";

    return `
    const { Model } = require("objection");
    const BaseModel = require('./baseModel.model');

    class ${className} extends BaseModel {
        static get tableName() {
            return '${table.name}';
        } 

        ${relationMappings} 
    }

    module.exports = ${className};`;
}

// Main function
function generateModels(sqlSchema) {
    const tables = parseSchema(sqlSchema);

    tables.forEach(table => {
        const modelContent = generateModelContent(table, tables);
        const fileName = path.join(OUTPUT_DIR, `${toCamelCase(table.name)}.model.js`);
        fs.writeFileSync(fileName, modelContent);
        console.log(`Generated model for ${table.name}`);
    });
}

// Example SQL schema (replace with your actual schema)
const sqlSchema = fs.readFileSync("./project.sql");

// Run the generator
generateModels(sqlSchema);
console.log("Model generation complete!");
