import { StatusCodes } from 'http-status-codes';
import { NextFunction, Request, Response } from "express"
import { AppError } from "./errorHandler";

export const requirePro = (req: Request, res: Response, next: NextFunction) => {
    let { plan } = (req as any).config;

    if (plan != 'pro')
        throw new AppError(StatusCodes.UNAUTHORIZED, "REQUIRES_PRO_PLAN", "Require PRO plan, please upgrade")

    next();
}

export const requireStandard = (req: Request, res: Response, next: NextFunction) => {
    let { plan } = (req as any).config;

    console.log("++++plan", plan);

    if (plan == 'free')
        throw new AppError(StatusCodes.UNAUTHORIZED, "REQUIRES_PRO/STD_PLAN", "Require PRO/Standard plan, please upgrade")
    next();
}
export default requirePro;
// module.exports = { requirePro, requireStandard }