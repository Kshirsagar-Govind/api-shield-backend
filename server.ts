import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
dotenv.config();
import helmet from 'helmet';
import cors from 'cors';
import { rateLimiter } from './middlewares/rateLimiter';
import redisClient from './config/redis';
import errorHandler from './middlewares/errorHandler';
import asyncHandler from './middlewares/asyncHandler';
import apiKeyValidate from './middlewares/apiKeysValidator';
import IpBlockCheck from './middlewares/ipBlockCheck';
import requirePro, { requireStandard } from './middlewares/planValidator';
import ApiRouter from './routes/apiKeyManage';
import ApiUsageRouter from './routes/apiUsage';

const app = express();
let PORT = process.env.PORT || 5000;

(async () => {
    await redisClient.connect();
    console.log("✅ REDIS SERVER CONNECTED.");
})()
let corsOption = {};

app.use(helmet());
app.use(express.json());
app.use(cors());

app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({ messgae: "SERVER IS WORKING PROPERLY" })
})

app.get('/login', IpBlockCheck, apiKeyValidate, rateLimiter, (req: Request, res: Response) => {
    res.status(200).json({ messgae: "LOGGED IN PROPERLY" })
})

app.get('/latest-episode', IpBlockCheck, apiKeyValidate, rateLimiter, requirePro, (req: Request, res: Response) => {
    res.status(200).json({ messgae: "Demon Slayer episode 100" })
})

app.get('/older-episode', IpBlockCheck, apiKeyValidate, rateLimiter, requireStandard, (req: Request, res: Response) => {
    res.status(200).json({ messgae: "Demon Slayer episode 100" })
})

app.get('/err-test', rateLimiter, asyncHandler((req: Request, res: Response) => {
    JSON.parse('INVALID JSON');
    res.status(200).json({ messgae: "Testing route" })
}))

app.get('/analytics', asyncHandler(async (req: Request, res: Response) => {
    const api_key = req.query.api_key as string;
    console.log();

    let usage = {};
    if (api_key) {
        usage = await redisClient.hGet("global_usage", api_key) || -1;
        res.status(200).json({ messgae: "Global API Usage", data: { [api_key]: usage } })
    }
    else
        usage = await redisClient.hGetAll("global_usage");
    const total = Object.values(usage).reduce(
        (acc: any, curr) => acc + Number(curr),
        0
    );
    res.status(200).json({ messgae: "Global API Usage", data: { ["total usage"]: total } })
}))

app.get('/top-users', asyncHandler(async (req: Request, res: Response) => {
    let data = await redisClient.hGetAll("global_usage");
    let sorted = Object.entries(data)
        .sort((a, b) => Number(b[1]) - Number(a[1]))
    res.status(200).json({ message: "Top users", success: true, data: sorted });
}))

app.get('/user-plans', asyncHandler(async (req: Request, res: Response) => {
    let data = await redisClient.hGetAll("global_usage");
    let usage = await redisClient.hGetAll("global_usage");
    let plans = await Promise.all(Object.keys(data).map(async (key) => {
        let plan = await redisClient.hGet(`api_key:${key}`, "plan");
        return { user: key, plan, usage: usage[key] || 0 };
    }));
    res.status(200).json({ message: "User plans and usage", success: true, data: plans });
}))


app.get('/test', (req: Request, res: Response) => {
    res.send("test working");
});

app.use('/api/api-key', ApiRouter)
app.use('/api/api-usage', ApiUsageRouter)
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`✅ SERVER IS RUNNING IN ${(process.env.node_env)?.toUpperCase()} ON PORT: ` + PORT)
})
