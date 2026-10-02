import { Request, Response } from "express";
import { AppError } from "../middlewares/errorHandler";
import { StatusCodes } from "http-status-codes";
import { ApiKeyGenerator } from "../utils/helpers";
import redisClient from "../config/redis";
import { timingSafeEqual } from "crypto";

export const Create_New_API = async (req: Request, res: Response) => {
    console.log("🔥 Creating New API");
    let { wait } = req.query;

    const apiKey = ApiKeyGenerator();
    const key = `api_key:${apiKey}`;
    const plan = 'pro';
    let time = wait == 'quick' ? 10 : wait == 'medium' ? 100 : wait == 'longer' ? 60 * 30 : 60 * 60;
    await redisClient.hSet(key, {
        plan: plan,
        limit: '2',
        time: time.toString(),
    })

    await redisClient.expire(key, 60 * 60 * 24);

    return res.status(StatusCodes.CREATED).json({
        success: true,
        apiKey,
        plan: plan,
        time,
        limit: 2
    });
};

export const Fetch_All_API_KEY = async (req: Request, res: Response) => {

    let usage = await redisClient.hGetAll("global_usage");

    return res.status(StatusCodes.CREATED).json({ message: "All API KEYS!", data: usage })
}

export const Upgrade_API_Plan = async (req: Request, res: Response) => {
    const upgradeSecret = process.env.PLAN_UPGRADE_SECRET;
    if (!upgradeSecret) {
        throw new AppError(StatusCodes.SERVICE_UNAVAILABLE, "PLAN_UPGRADE_NOT_CONFIGURED", "Plan upgrades are not configured")
    }

    const providedSecret = Buffer.from(req.get("x-plan-upgrade-secret") || "");
    const expectedSecret = Buffer.from(upgradeSecret);
    if (providedSecret.length !== expectedSecret.length || !timingSafeEqual(providedSecret, expectedSecret)) {
        throw new AppError(StatusCodes.FORBIDDEN, "INVALID_PLAN_UPGRADE_SECRET", "Invalid plan upgrade credentials")
    }

    const { apiKey, plan } = req.body ?? {};
    if (typeof apiKey !== "string" || !apiKey.trim()) {
        throw new AppError(StatusCodes.BAD_REQUEST, "MISSING_API_KEY", "Provide an API key to update")
    }
    if (typeof plan !== "string" || !["free", "standard", "pro"].includes(plan)) {
        throw new AppError(StatusCodes.BAD_REQUEST, "INVALID_PLAN", "Plan must be free, standard, or pro")
    }

    const key = `api_key:${apiKey.trim()}`;
    const existingKey = await redisClient.hGetAll(key);
    if (Object.keys(existingKey).length === 0) {
        throw new AppError(StatusCodes.NOT_FOUND, "API_KEY_NOT_FOUND", "API key not found")
    }

    await redisClient.hSet(key, { plan });
    return res.status(StatusCodes.OK).json({ success: true, apiKey: apiKey.trim(), plan });
};

export const Remove_New_API = async (req: Request, res: Response) => {
    console.log("Removing API");
    let { api_key } = req.params;
    if (!api_key) {
        throw new AppError(StatusCodes.BAD_REQUEST, "MISSING_API_KEY", "Please Provide API Key to remove")
    }
    redisClient.del(api_key)
    res.status(StatusCodes.OK).json({
        success: true,
        message: "API key deleted successfully"
    });
}