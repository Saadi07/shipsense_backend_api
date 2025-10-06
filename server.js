require("./init")();
const http = require("http");
const log = require("./logger");
const db = require("./db");

log.info({ db: db.client.config.connection.host }, "DB instance in app.js:");

const swaggerAutogen = require("swagger-autogen")({ openapi: process.env.SWAGGER_VERSION });

const {
    SWAGGER_OUTPUT_FILE,
    SWAGGER_ENDPOINT_DIR,
    GENERATE_SWAGGER_ENABLED,
    PORT,
    API_VERSION
} = process.env;

log.info({
    SWAGGER_OUTPUT_FILE,
    SWAGGER_ENDPOINT_DIR,
    PORT
}, "swagger options");

async function main() {
    if (GENERATE_SWAGGER_ENABLED === "yes") {
        log.info("generating api swagger...");
        await swaggerAutogen(SWAGGER_OUTPUT_FILE, [SWAGGER_ENDPOINT_DIR], require("./swagger"));
        log.info("generating api swagger... done");
    }
    const app = require("./app");
    app.set("port", PORT);
    http.createServer(app).listen(PORT, () => log.info(`server is listening on : http://localhost:${PORT}/api/${API_VERSION}/api-docs`));
}

main();
