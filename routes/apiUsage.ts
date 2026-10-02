

import { Request, Response, Router } from 'express'
import asyncHandler from '../middlewares/asyncHandler';
import redisClient from '../config/redis';
import { StatusCodes } from 'http-status-codes';

const router = Router();

router.get('/', asyncHandler(async (req: Request, res: Response) => {
    let apiUsage = await redisClient.hGetAll('route_usage');
    return res.status(StatusCodes.OK).json({ message: "Route usage", data: apiUsage });
}))

router.get('/summary', asyncHandler(async (req: Request, res: Response) => {
    let apiUsage = await redisClient.hGetAll('route_usage');
    let userUsage = await redisClient.hGetAll('global_usage');

    let totalUsage = Object.values(userUsage).reduce((acc, curr) => acc + Number(curr), 0);
    let topUsers = sortData(userUsage);
    let topRoutes = sortData(apiUsage);

    return res.status(StatusCodes.OK).json({ message: "Route usage", data: { totalUsage, topUsers, topRoutes  } });
}))

    let sortData = (userUsage:Record<string,string>)=>{
        return Object.entries(userUsage).sort((a,b)=>Number(b[1])-Number(a[1]));
    }


export default router;
