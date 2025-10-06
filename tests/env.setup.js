process.env = {
    GLOBAL_CONFIG: "test",
    OAUTH_CONFIG: "test",
    GMLC_CONFIG: "test",
    NODE_ENV: "test",
    TENANT: "test"
};

const data = require("jest-extended");
expect.extend(data);
