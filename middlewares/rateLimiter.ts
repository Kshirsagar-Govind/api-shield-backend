import { Request, Response, NextFunction } from 'express';
import redisClient from '../config/redis';
import { StatusCodes } from 'http-status-codes';
import { AppError } from './errorHandler';

export const rateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const apikey = (req as any).apiKey;
    const config = (req as any).config;

    if (!apikey) {
        return res.status(StatusCodes.NOT_FOUND).json({ message: "API key missing" });
    }
    let ip = req.ip;
    const blockKey = `ip_block_${ip}`;

    const rateKey = `rate_limit:${apikey}`;
    const violationKey = `violationKey:${ip}`;
    const now = Date.now();
    const windowSize = config.time * 1000;
    let violations = await redisClient.incr(violationKey);
    await redisClient.zRemRangeByScore(rateKey, 0, now - windowSize);
    const count = await redisClient.zCard(rateKey);


    if (violations === 1) {
        await redisClient.expire(violationKey, 60 * 10);
    } else if (violations >= 50) {
        await redisClient.set(blockKey, 'BLOCKED');
        await redisClient.expire(blockKey, 60 * 10);
    }
    console.log({ count, config });

    if (count > config.limit) {
        throw new AppError(StatusCodes.TOO_MANY_REQUESTS, 'TO_MANY_REQUESTS', 'Request limit reached, please try after some time')
    }

    await redisClient.zAdd(rateKey, {
        score: now,
        value: `${now}-${Math.random()}`
    })

    await redisClient.expire(rateKey, config.time);
    res.setHeader('X-RateLimit-Limit', config.limit);
    res.setHeader('X-RateLimit-Remaining', config.limit - count - 1);
    await redisClient.hIncrBy("global_usage", apikey, 1);
    next();
}