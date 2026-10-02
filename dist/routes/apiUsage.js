"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const asyncHandler_1 = __importDefault(require("../middlewares/asyncHandler"));
const redis_1 = __importDefault(require("../config/redis"));
const http_status_codes_1 = require("http-status-codes");
const router = (0, express_1.Router)();
router.get('/', (0, asyncHandler_1.default)(async (req, res) => {
    let apiUsage = await redis_1.default.hGetAll('route_usage');
    return res.status(http_status_codes_1.StatusCodes.OK).json({ message: "Route usage", data: apiUsage });
}));
router.get('/summary', (0, asyncHandler_1.default)(async (req, res) => {
    let apiUsage = await redis_1.default.hGetAll('route_usage');
    let userUsage = await redis_1.default.hGetAll('global_usage');
    let totalUsage = Object.values(userUsage).reduce((acc, curr) => acc + Number(curr), 0);
    let topUsers = sortData(userUsage);
    let topRoutes = sortData(apiUsage);
    return res.status(http_status_codes_1.StatusCodes.OK).json({ message: "Route usage", data: { totalUsage, topUsers, topRoutes } });
}));
let sortData = (userUsage) => {
    return Object.entries(userUsage).sort((a, b) => Number(b[1]) - Number(a[1]));
};
exports.default = router;
