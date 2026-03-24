"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
let logFilePath = path_1.default.join(__dirname, '..', 'logs', 'error.log');
const logger = (err) => {
    let logDir = path_1.default.dirname(logFilePath);
    if (!fs_1.default.existsSync(logDir)) {
        fs_1.default.mkdirSync(logDir, { recursive: true });
    }
    let log = `------------------------------
${err.code}
------------------------------
[${new Date().toLocaleString()}]
Request ID : ${err.req_id}
Method : ${err.method}
Path : ${err.path}
Status Code: ${err.statusCode}   
Code: ${err.code}
Message: ${err.message}
Error Stack: ${err.stack}
------------------------------\n\n`;
    fs_1.default.appendFileSync(logFilePath, log);
};
exports.default = logger;
