import { NextFunction, Request, Response } from "express";
import redisClient from "../config/redis";
import { AppError } from "./errorHandler";
import { StatusCodes } from "http-status-codes";

const IpBlockCheck = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let ip = req.ip;
  const blockKey = `ip_block_${ip}`;
  const isBlocked = await redisClient.get(blockKey);

  if (isBlocked) {
    throw new AppError(
      StatusCodes.TOO_MANY_REQUESTS,
      "IP_BLOCKED",
      "Due to many request this IP is blocked",
    );
  }

  next();
};
export default IpBlockCheck;
