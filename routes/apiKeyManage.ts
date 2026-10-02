import express from 'express';
import asyncHandler from '../middlewares/asyncHandler';
import { Create_New_API, Fetch_All_API_KEY, Remove_New_API, Upgrade_API_Plan } from '../controllers/apiKeyManager';
const router = express.Router();

router.post('/create', asyncHandler(Create_New_API));
router.patch('/plan', asyncHandler(Upgrade_API_Plan));
router.get('/', asyncHandler(Fetch_All_API_KEY));
router.get('/remove:api_key', asyncHandler(Remove_New_API));



export default router;