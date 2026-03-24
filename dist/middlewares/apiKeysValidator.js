"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const errorHandler_1 = require("./errorHandler");
const http_status_codes_1 = require("http-status-codes");
const VALID_API_KEYS = ['govind_123', 'user2'];
const API_KEY_CONFIG = {
    "govind_123": { limit: 5, time: 60 * 60 * 24 },
    "user2": { limit: 2, time: 60 * 60 * 12 },
};
const apiKeyValidate = async (req, res, next) => {
    const apikey = req.headers['x-api-key'];
    const config = API_KEY_CONFIG[apikey];
    if (!apikey)
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.UNAUTHORIZED, "API_KEY_MISSING", "API key is required");
    else if (!VALID_API_KEYS.includes(apikey))
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.UNAUTHORIZED, "INVALID_API_KEY", "Invalid API Key Provided");
    else if (!config)
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.UNAUTHORIZED, "INVALID_API_KEY", "API key is not registered or invalid");
    req.apiKey = apikey;
    req.config = API_KEY_CONFIG[apikey];
    next();
};
exports.default = apiKeyValidate;
