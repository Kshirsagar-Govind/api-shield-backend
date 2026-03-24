"use strict";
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
(0, helmet_1.default)();
express_1.default.json();
const app = (0, express_1.default)();
let PORT = process.env.PORT || 5000;
(async () => {
    await redis_1.default.connect();
    console.log("✅ REDIS SERVER CONNECTED.");
})();
let corsOption = {};
app.use((0, cors_1.default)());
app.get('/health', (req, res) => {
    res.status(200).json({ messgae: "SERVER IS WORKING PROPERLY" });
});
app.get('/login', ipBlockCheck_1.default, apiKeysValidator_1.default, rateLimiter_1.rateLimiter, (req, res) => {
    res.status(200).json({ messgae: "LOGGED IN PROPERLY" });
});
app.get('/login2', ipBlockCheck_1.default, apiKeysValidator_1.default, rateLimiter_1.rateLimiter, (req, res) => {
    res.status(200).json({ messgae: "LOGGED IN PROPERLY" });
});
app.get('/err-test', rateLimiter_1.rateLimiter, (0, asyncHandler_1.default)((req, res) => {
    JSON.parse('INVALID JSON');
    res.status(200).json({ messgae: "Testing route" });
}));
app.get('/api/analytics', (0, asyncHandler_1.default)(async (req, res) => {
    let usage = await redis_1.default.hGetAll("global_usage");
    res.status(200).json({ messgae: "Testing route", data: usage });
}));
app.listen(PORT, () => {
    console.log(`✅ SERVER IS RUNNING IN ${(process.env.node_env)?.toUpperCase()} ON PORT: ` + PORT);
});
app.use(errorHandler_1.default);
