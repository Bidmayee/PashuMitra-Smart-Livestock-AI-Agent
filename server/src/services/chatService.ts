import { CoordinatorAgent } from '../agents/coordinatorAgent';

const coordinatorAgent = new CoordinatorAgent();

export interface ChatResponse {
  reply: string;
}

export class ChatService {
  /**
   * Processes a chat message from a user by delegating to the CoordinatorAgent.
   * 
   * @param message The message sent by the user/farmer.
   * @returns ChatResponse object
   */
  public async getChatResponse(message: string): Promise<ChatResponse> {
    try {
      const response = await coordinatorAgent.coordinate(message);
      return {
        reply: response.reply
      };
    } catch (error: any) {
      console.error('Error in Coordinator Agent coordination:', error);
      return {
        reply: "I'm having trouble connecting to the AI core right now due to high demand. Please wait a moment and try again.",
      };
    }
  }
}
