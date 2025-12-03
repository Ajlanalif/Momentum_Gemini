import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { chat } from '../controllers/ai.chat.controller';
import { getContext, updateContext } from '../controllers/ai.context.controller';
import { generatePlan, rebalancePlan } from '../controllers/ai.plan.controller';
import { generateDailySummary, generateMonthlySummary } from '../controllers/ai.summary.controller';
import {
  processImage,
  processAudio,
  saveSyllabus,
  saveAssignment,
  multimodalChat
} from '../controllers/ai.multimodal.controller';

const router = Router();

// Chat endpoint
router.post('/chat', authenticate, chat);

// Context endpoints
router.get('/context', authenticate, getContext);
router.put('/context', authenticate, updateContext);

// Plan endpoints
router.post('/plan', authenticate, generatePlan);
router.post('/plan/rebalance', authenticate, rebalancePlan);

// Summary endpoints
router.post('/summary/daily', authenticate, generateDailySummary);
router.post('/summary/monthly', authenticate, generateMonthlySummary);

// Multimodal endpoints (image/audio processing)
router.post('/multimodal/process/image', authenticate, processImage);
router.post('/multimodal/process/audio', authenticate, processAudio);
router.post('/multimodal/save/syllabus', authenticate, saveSyllabus);
router.post('/multimodal/save/assignment', authenticate, saveAssignment);
router.post('/multimodal/chat', authenticate, multimodalChat);

export default router;

