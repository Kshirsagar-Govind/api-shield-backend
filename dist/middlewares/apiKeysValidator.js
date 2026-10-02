"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const errorHandler_1 = require("./errorHandler");
const http_status_codes_1 = require("http-status-codes");
const redis_1 = __importDefault(require("../config/redis"));
const apiKeyValidate = async (req, res, next) => {
    const apikey = req.headers['x-api-key'];
    let configFound = await redis_1.default.hGetAll(`api_key:${apikey}`);
    if (!configFound || !Object.entries(configFound).length) {
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.UNAUTHORIZED, "INVALID_API_KEY", "Invalid api key provided");
    }
    if (!apikey)
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.UNAUTHORIZED, "API_KEY_MISSING", "API key is required");
    req.apiKey = apikey;
    let rawConfig = await redis_1.default.hGetAll(`api_key:${apikey}`);
    if (Object.keys(rawConfig).length === 0) {
        throw new errorHandler_1.AppError(401, "INVALID_API_KEY", "API key not registered");
    }
    const config = {
        plan: rawConfig.plan,
        limit: Number(rawConfig.limit),
        time: Number(rawConfig.time)
    };
    req.config = config;
    next();
};
exports.default = apiKeyValidate;
