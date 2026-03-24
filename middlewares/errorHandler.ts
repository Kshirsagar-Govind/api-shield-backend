import logger from "../utils/logger"
import { Request, Response, NextFunction } from 'express'

interface iErr extends Error {
    statusCode: number
    code: string
}

const errorHandler = (err: iErr, req: Request, res: Response, next: NextFunction) => {
    let code = err.code || "INTERNAL_SERVER_ERROR";
    let statusCode = err.statusCode || 500;
    let message = err.message || "Server error occured";
    let req_id = req.ip + '_' + Date.now();

    logger({
        method: req.method,
        path: req.originalUrl,
        code,
        statusCode,
        message,
        stack: err.stack,
        req_id
    });
    return res
        .status(statusCode)
        .json({
            success: false,
            code,
            message,
            stack: process.env.NODE_ENV != 'production' ? err.stack : undefined
        })
}

export class AppError extends Error {
    statusCode: number;
    code: string;

    constructor(statusCode: number, code: string, message: string) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        Error.captureStackTrace(this, this.constructor);
    }

}

export default errorHandler;