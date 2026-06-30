import { Router } from 'express';
import { ChatController } from '../controllers/chatController';

const router = Router();
const chatController = new ChatController();

// POST /api/chat
router.post('/chat', (req, res, next) => chatController.handleChat(req, res, next));

export default router;
