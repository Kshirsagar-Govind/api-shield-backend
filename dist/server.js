"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const rateLimiter_1 = require("./middlewares/rateLimiter");
const redis_1 = __importDefault(require("./config/redis"));
const errorHandler_1 = __importDefault(require("./middlewares/errorHandler"));
const asyncHandler_1 = __importDefault(require("./middlewares/asyncHandler"));
const apiKeysValidator_1 = __importDefault(require("./middlewares/apiKeysValidator"));
const ipBlockCheck_1 = __importDefault(require("./middlewares/ipBlockCheck"));
const planValidator_1 = __importStar(require("./middlewares/planValidator"));
const apiKeyManage_1 = __importDefault(require("./routes/apiKeyManage"));
const apiUsage_1 = __importDefault(require("./routes/apiUsage"));
const app = (0, express_1.default)();
let PORT = process.env.PORT || 5000;
(async () => {
    await redis_1.default.connect();
    console.log("✅ REDIS SERVER CONNECTED.");
})();
let corsOption = {};
app.use((0, helmet_1.default)());
app.use(express_1.default.json());
app.use((0, cors_1.default)());
app.get('/health', (req, res) => {
    res.status(200).json({ messgae: "SERVER IS WORKING PROPERLY" });
});
app.get('/login', ipBlockCheck_1.default, apiKeysValidator_1.default, rateLimiter_1.rateLimiter, (req, res) => {
    res.status(200).json({ messgae: "LOGGED IN PROPERLY" });
});
app.get('/latest-episode', ipBlockCheck_1.default, apiKeysValidator_1.default, rateLimiter_1.rateLimiter, planValidator_1.default, (req, res) => {
    res.status(200).json({ messgae: "Demon Slayer episode 100" });
});
app.get('/older-episode', ipBlockCheck_1.default, apiKeysValidator_1.default, rateLimiter_1.rateLimiter, planValidator_1.requireStandard, (req, res) => {
    res.status(200).json({ messgae: "Demon Slayer episode 100" });
});
app.get('/err-test', rateLimiter_1.rateLimiter, (0, asyncHandler_1.default)((req, res) => {
    JSON.parse('INVALID JSON');
    res.status(200).json({ messgae: "Testing route" });
}));
app.get('/analytics', (0, asyncHandler_1.default)(async (req, res) => {
    const api_key = req.query.api_key;
    console.log();
    let usage = {};
    if (api_key) {
        usage = await redis_1.default.hGet("global_usage", api_key) || -1;
        res.status(200).json({ messgae: "Global API Usage", data: { [api_key]: usage } });
    }
    else
        usage = await redis_1.default.hGetAll("global_usage");
    const total = Object.values(usage).reduce((acc, curr) => acc + Number(curr), 0);
    res.status(200).json({ messgae: "Global API Usage", data: { ["total usage"]: total } });
}));
app.get('/top-users', (0, asyncHandler_1.default)(async (req, res) => {
    let data = await redis_1.default.hGetAll("global_usage");
    let sorted = Object.entries(data)
        .sort((a, b) => Number(b[1]) - Number(a[1]));
    res.status(200).json({ message: "Top users", success: true, data: sorted });
}));
app.get('/user-plans', (0, asyncHandler_1.default)(async (req, res) => {
    let data = await redis_1.default.hGetAll("global_usage");
    let usage = await redis_1.default.hGetAll("global_usage");
    let plans = await Promise.all(Object.keys(data).map(async (key) => {
        let plan = await redis_1.default.hGet(`api_key:${key}`, "plan");
        return { user: key, plan, usage: usage[key] || 0 };
    }));
    res.status(200).json({ message: "User plans and usage", success: true, data: plans });
}));
app.get('/test', (req, res) => {
    res.send("test working");
});
app.use('/api/api-key', apiKeyManage_1.default);
app.use('/api/api-usage', apiUsage_1.default);
app.use(errorHandler_1.default);
app.listen(PORT, () => {
    console.log(`✅ SERVER IS RUNNING IN ${(process.env.node_env)?.toUpperCase()} ON PORT: ` + PORT);
});
