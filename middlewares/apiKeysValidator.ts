import { NextFunction, Request, Response } from "express";
import { AppError } from "./errorHandler";
import { StatusCodes } from 'http-status-codes';
import redisClient from "../config/redis";

type ApiKeyConfig = {
    plan: string;
    limit: number;
    time: number;
};

const apiKeyValidate = async (req: Request, res: Response, next: NextFunction) => {
    const apikey = req.headers['x-api-key'] as string;
    let configFound = await redisClient.hGetAll(`api_key:${apikey}`);
    console.log(configFound, '++++++++++++++++++configFound', apikey);

    if (!configFound || !Object.entries(configFound).length) {
        throw new AppError(StatusCodes.UNAUTHORIZED, "INVALID_API_KEY", "Invalid api key provided")
    }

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