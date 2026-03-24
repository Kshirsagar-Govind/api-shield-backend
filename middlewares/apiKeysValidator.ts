import { NextFunction, Request, Response } from "express";
import { AppError } from "./errorHandler";
import { StatusCodes } from 'http-status-codes';
import redisClient from "../config/redis";

const VALID_API_KEYS = ['govind_123', 'user2', 'user1'];

// const API_KEY_CONFIG: Record<string, { plan: string, limit: number, time: number }> = {
//     "govind_123": { plan: 'pro', limit: 5, time: 60 * 60 * 24 },
//     "user2": { plan: 'free', limit: 2, time: 60 * 60 * 12 },
//     "user1": { plan: 'standard', limit: 20, time: 60 * 60 * 24 },
// };

type ApiKeyConfig = {
    plan: string;
    limit: number;
    time: number;
};

const apiKeyValidate = async (req: Request, res: Response, next: NextFunction) => {
    const apikey = req.headers['x-api-key'] as string;

    // await redisClient.hSet(`api_key:govind_123`,{
    //     plan:'pro',
    //     limit:'5',
    //     time:'86400',
    // })
    // await redisClient.hSet(`api_key:user1`,{
    //     plan:'pro',
    //     limit:'20',
    //     time:'86400',
    // })
    // await redisClient.hSet(`api_key:user2`,{
    //     plan:'pro',
    //     limit:'2',
    //     time:'43200',
    // })

    if (!apikey)
        throw new AppError(StatusCodes.UNAUTHORIZED, "API_KEY_MISSING", "API key is required");

    (req as any).apiKey = apikey;

    let rawConfig = await redisClient.hGetAll(`api_key:${apikey}`);

    if (Object.keys(rawConfig).length === 0) {
        throw new AppError(401, "INVALID_API_KEY", "API key not registered");
    }

    const config: ApiKeyConfig = {
        plan: rawConfig.plan,
        limit: Number(rawConfig.limit),
        time: Number(rawConfig.time)
    };

    (req as any).config = config;
    next();
}

export default apiKeyValidate;