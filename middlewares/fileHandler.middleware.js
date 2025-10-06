const fs = require("fs-extra");
const multer = require("multer");
const path = require("path");

const logPath = (file) => {
    const { originalname } = file;
    const extName = path.extname(originalname);
    const fileName = path.basename(originalname, extName);
    return `${fileName}_${+Date.now()}${extName}`.replace(/ /g, "");
};

function middleware(pathName, fileKeyName, maxCount = 1) {
    const storage = multer.diskStorage({
        destination: (req, file, cb) => cb(null, path.resolve(`./public/${pathName}`)),
        filename: (req, file, cb) => cb(null, logPath(file))
    });
    return multer({
        storage,
        limits: {
            fileSize: 1024 * 1024 * 5
        }
    }).fields([{ name: fileKeyName, maxCount }]);
}

module.exports = middleware;
