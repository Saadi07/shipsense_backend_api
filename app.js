"use strict";

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const bodyParser = require("body-parser");
const responseTime = require("response-time");
const moment = require("moment");
const { engine: expressHandlebars } = require("express-handlebars");
const app = express();
const router = express.Router();
const swaggerFile = require("./swagger-output.json");
const log = require("./logger");
const errorMiddleware = require("./middlewares/error.middleware");
const rateLimiterMiddleware = require("./middlewares/rateLimiter.middleware");

const appRouter = require("./routes");

const { API_VERSION } = process.env;

router.get("/health", (req, res) => res.send("ok"));
router.get("/swagger.json", (req, res) => res.json(swaggerFile));
morgan.token("date", () => moment().format("YYYY-MM-DD HH:mm:ss"));

app
    .disable("x-powered-by")
    .engine("handlebars", expressHandlebars())
    .set("views", path.join(__dirname, "views"))
    .set("view engine", "handlebars")
    .set("trust proxy", 1)
    .use(responseTime())
    .use((req, res, next) => { req.currentTime = Date.now(); next(); })
    .use(helmet.frameguard())
    .use(helmet.hidePoweredBy())
    .use(helmet.noSniff())
    .use(helmet.referrerPolicy())
    .use(helmet.xssFilter())
    .use(helmet.dnsPrefetchControl())
    .use(cors({ origin: true, credentials: true }))
    .use(morgan("[:date] :remote-addr :method :url :response-time ms - :status"))
    .use(bodyParser.urlencoded({ limit: "100mb", extended: false }))
    .use(bodyParser.json({ limit: "100mb" }))
    .use(cookieParser())
    .use(rateLimiterMiddleware())
    .use(express.static(path.join(__dirname, "public")))
    .use(`/api/${API_VERSION}/api-docs`, swaggerUi.serve, swaggerUi.setup(swaggerFile))
    .use(`/api/${API_VERSION}`, appRouter)
    .use(errorMiddleware());

process.on("uncaughtException", (error) => {
    log.error({ message: "Uncaught Exception", error: error.stack || error });
    process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
    log.error({ message: "Unhandled Rejection", reason, promise });
    process.exit(1);
});

module.exports = app;
