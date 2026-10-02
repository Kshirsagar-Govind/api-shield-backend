"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const asyncHandler_1 = __importDefault(require("../middlewares/asyncHandler"));
const apiKeyManager_1 = require("../controllers/apiKeyManager");
const router = express_1.default.Router();
router.post('/create', (0, asyncHandler_1.default)(apiKeyManager_1.Create_New_API));
router.patch('/plan', (0, asyncHandler_1.default)(apiKeyManager_1.Upgrade_API_Plan));
router.get('/', (0, asyncHandler_1.default)(apiKeyManager_1.Fetch_All_API_KEY));
router.get('/remove:api_key', (0, asyncHandler_1.default)(apiKeyManager_1.Remove_New_API));
exports.default = router;
