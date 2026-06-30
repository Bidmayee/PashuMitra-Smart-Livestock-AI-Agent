import { Request, Response, NextFunction } from 'express';
import { ChatService } from '../services/chatService';

const chatService = new ChatService();

export class ChatController {
  /**
   * Handles POST /api/chat
   */
  public async handleChat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { message } = req.body;

      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Message field is required and must be a string.' });
        return;
      }

      const response = await chatService.getChatResponse(message);
      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}
