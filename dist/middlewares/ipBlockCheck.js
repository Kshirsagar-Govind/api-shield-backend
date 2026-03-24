"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const redis_1 = __importDefault(require("../config/redis"));
const errorHandler_1 = require("./errorHandler");
const http_status_codes_1 = require("http-status-codes");
const IpBlockCheck = async (req, res, next) => {
    let ip = req.ip;
    const blockKey = `ip_block_${ip}`;
    const isBlocked = await redis_1.default.get(blockKey);
    if (isBlocked) {
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.TOO_MANY_REQUESTS, 'IP_BLOCKED', 'Due to many request this IP is blocked');
    }
    next();
};
exports.default = IpBlockCheck;
