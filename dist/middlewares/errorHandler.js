"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
const logger_1 = __importDefault(require("../utils/logger"));
const errorHandler = (err, req, res, next) => {
    let code = err.code || "INTERNAL_SERVER_ERROR";
    let statusCode = err.statusCode || 500;
    let message = err.message || "Server error occured";
    let req_id = req.ip + '_' + Date.now();
    (0, logger_1.default)({
        method: req.method,
        path: req.originalUrl,
        code,
        statusCode,
        message,
        stack: err.stack,
        req_id
    });
    return res
        .status(statusCode)
        .json({
        success: false,
        code,
        message,
        stack: process.env.NODE_ENV != 'production' ? err.stack : undefined
    });
};
class AppError extends Error {
    constructor(statusCode, code, message) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
exports.default = errorHandler;
