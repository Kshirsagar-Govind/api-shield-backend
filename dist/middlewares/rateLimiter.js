"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimiter = void 0;
const redis_1 = __importDefault(require("../config/redis"));
const http_status_codes_1 = require("http-status-codes");
const errorHandler_1 = require("./errorHandler");
const rateLimiter = async (req, res, next) => {
    const apikey = req.apiKey;
    const config = req.config;
    if (!apikey) {
        return res.status(http_status_codes_1.StatusCodes.NOT_FOUND).json({ message: "API key missing" });
    }
    let ip = req.ip;
    const blockKey = `ip_block_${ip}`;
    const rateKey = `rate_limit:${apikey}`;
    const violationKey = `violationKey:${ip}`;
    const now = Date.now();
    const windowSize = config.time * 1000;
    let violations = await redis_1.default.incr(violationKey);
    await redis_1.default.zRemRangeByScore(rateKey, 0, now - windowSize);
    const count = await redis_1.default.zCard(rateKey);
    if (violations === 1) {
        await redis_1.default.expire(violationKey, 60 * 10);
    }
    else if (violations >= 5) {
        await redis_1.default.set(blockKey, 'BLOCKED');
        await redis_1.default.expire(blockKey, 60 * 10);
    }
    if (count > config.limit) {
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.TOO_MANY_REQUESTS, 'TO_MANY_REQUESTS', 'Request limit reached, please try after some time');
    }
    await redis_1.default.zAdd(rateKey, {
        score: now,
        value: `${now}-${Math.random()}`
    });
    await redis_1.default.expire(rateKey, config.time);
    res.setHeader('X-RateLimit-Limit', config.limit);
    res.setHeader('X-RateLimit-Remaining', config.limit - count - 1);
    await redis_1.default.hIncrBy("global_usage", apikey, 1);
    next();
};
exports.rateLimiter = rateLimiter;
