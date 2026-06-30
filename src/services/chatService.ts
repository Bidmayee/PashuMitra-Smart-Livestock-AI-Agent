import axios from 'axios';

// Create an Axios client reading the base URL from Vite's environment variables
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Sends a chat message to the Express backend and returns the reply.
 * 
 * @param message The user/farmer's question.
 * @returns Promise resolving to the AI assistant's text response.
 */
export const sendChatMessage = async (message: string): Promise<string> => {
  const response = await api.post<{ reply: string }>('/api/chat', { message });
  return response.data.reply;
};
