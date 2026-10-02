"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Remove_New_API = exports.Upgrade_API_Plan = exports.Fetch_All_API_KEY = exports.Create_New_API = void 0;
const errorHandler_1 = require("../middlewares/errorHandler");
const http_status_codes_1 = require("http-status-codes");
const helpers_1 = require("../utils/helpers");
const redis_1 = __importDefault(require("../config/redis"));
const crypto_1 = require("crypto");
const Create_New_API = async (req, res) => {
    console.log("🔥 Creating New API");
    let { wait } = req.query;
    const apiKey = (0, helpers_1.ApiKeyGenerator)();
    const key = `api_key:${apiKey}`;
    const plan = 'pro';
    let time = wait == 'quick' ? 10 : wait == 'medium' ? 100 : wait == 'longer' ? 60 * 30 : 60 * 60;
    await redis_1.default.hSet(key, {
        plan: plan,
        limit: '2',
        time: time.toString(),
    });
    await redis_1.default.expire(key, 60 * 60 * 24);
    return res.status(http_status_codes_1.StatusCodes.CREATED).json({
        success: true,
        apiKey,
        plan: plan,
        time,
        limit: 2
    });
};
exports.Create_New_API = Create_New_API;
const Fetch_All_API_KEY = async (req, res) => {
    let usage = await redis_1.default.hGetAll("global_usage");
    return res.status(http_status_codes_1.StatusCodes.CREATED).json({ message: "All API KEYS!", data: usage });
};
exports.Fetch_All_API_KEY = Fetch_All_API_KEY;
const Upgrade_API_Plan = async (req, res) => {
    const upgradeSecret = process.env.PLAN_UPGRADE_SECRET;
    if (!upgradeSecret) {
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.SERVICE_UNAVAILABLE, "PLAN_UPGRADE_NOT_CONFIGURED", "Plan upgrades are not configured");
    }
    const providedSecret = Buffer.from(req.get("x-plan-upgrade-secret") || "");
    const expectedSecret = Buffer.from(upgradeSecret);
    if (providedSecret.length !== expectedSecret.length || !(0, crypto_1.timingSafeEqual)(providedSecret, expectedSecret)) {
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.FORBIDDEN, "INVALID_PLAN_UPGRADE_SECRET", "Invalid plan upgrade credentials");
    }
    const { apiKey, plan } = req.body ?? {};
    if (typeof apiKey !== "string" || !apiKey.trim()) {
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.BAD_REQUEST, "MISSING_API_KEY", "Provide an API key to update");
    }
    if (typeof plan !== "string" || !["free", "standard", "pro"].includes(plan)) {
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.BAD_REQUEST, "INVALID_PLAN", "Plan must be free, standard, or pro");
    }
    const key = `api_key:${apiKey.trim()}`;
    const existingKey = await redis_1.default.hGetAll(key);
    if (Object.keys(existingKey).length === 0) {
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.NOT_FOUND, "API_KEY_NOT_FOUND", "API key not found");
    }
    await redis_1.default.hSet(key, { plan });
    return res.status(http_status_codes_1.StatusCodes.OK).json({ success: true, apiKey: apiKey.trim(), plan });
};
exports.Upgrade_API_Plan = Upgrade_API_Plan;
const Remove_New_API = async (req, res) => {
    console.log("Removing API");
    let { api_key } = req.params;
    if (!api_key) {
        throw new errorHandler_1.AppError(http_status_codes_1.StatusCodes.BAD_REQUEST, "MISSING_API_KEY", "Please Provide API Key to remove");
    }
    redis_1.default.del(api_key);
    res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: "API key deleted successfully"
    });
};
exports.Remove_New_API = Remove_New_API;
