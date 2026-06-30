import { LlmAgent, Runner, InMemorySessionService, isFinalResponse, stringifyContent } from '@google/adk';
import { config } from '../config/env';

// Ensure the API key environment variable is populated for @google/adk
if (!process.env.GEMINI_API_KEY) {
  process.env.GEMINI_API_KEY = config.geminiApiKey;
}

// Single central session database shared across all agents
export const sharedSessionService = new InMemorySessionService();

export class Agent {
  public name: string;
  public instruction: string;
  private agent: LlmAgent;
  private runner: Runner;

  constructor(name: string, instruction: string, description?: string) {
    this.name = name;
    this.instruction = instruction;
    
    this.agent = new LlmAgent({
      name: name.replace(/[^a-zA-Z0-9_-]/g, '_'), // Ensure name is a valid JS identifier
      model: 'gemini-2.5-flash',
      instruction: this.instruction,
      description: description || `Specialized agent for ${name}`
    });
    
    this.runner = new Runner({
      appName: 'PashuMitra',
      agent: this.agent,
      sessionService: sharedSessionService
    });
  }

  public async run(message: string, context?: string, sessionId = 'farmer-session'): Promise<string> {
    const fullMessage = context ? `${context}\n\nUser Question: ${message}` : `User Question: ${message}`;
    let responseText = '';

    console.log(`\n========================================`);
    console.log(`[Agent Request] Agent: ${this.name}`);
    console.log(`[Agent Request] Session ID: ${sessionId}`);
    console.log(`[Agent Request] User Message: "${message}"`);
    if (context) {
      console.log(`[Agent Request] Context provided (length: ${context.length})`);
    }
    console.log(`========================================`);

    try {
      // Retrieve the session from the shared session service, creating it if it doesn't exist
      let session = await sharedSessionService.getSession({
        appName: 'PashuMitra',
        userId: 'farmer',
        sessionId
      });

      if (!session) {
        session = await sharedSessionService.createSession({
          appName: 'PashuMitra',
          userId: 'farmer',
          sessionId,
          state: {}
        });
      } else {
        // Sanitize session history: retain only successful events with content and no errors
        session.events = session.events.filter(event => 
          !event.errorCode && 
          event.content && 
          event.content.parts && 
          event.content.parts.some(p => p.text)
        );
        
        // Keep only the last 10 messages/events in memory
        if (session.events.length > 10) {
          session.events = session.events.slice(-10);
        }
      }

      console.log(`[Gemini Request][${this.name}] Sending prompt with ${session.events.length} history events.`);

      for await (const event of this.runner.runAsync({
        userId: 'farmer',
        sessionId,
        newMessage: { role: 'user', parts: [{ text: fullMessage }] }
      })) {
        // Log every ADK event for debugging
        if (event.errorCode) {
          console.error(`[Gemini Response Error Event][${this.name}]:`, JSON.stringify(event));
          throw new Error(`ADK Error [${event.errorCode}]: ${event.errorMessage}`);
        }

        if (isFinalResponse(event)) {
          responseText = stringifyContent(event);
          console.log(`[Gemini Response][${this.name}] Successfully generated final response (length: ${responseText.length}).`);
        }
      }
    } catch (error: any) {
      console.error(`[Caught Exception][${this.name}]:`, error);
      
      // Return a friendly domain-specific fallback message instead of throwing
      if (this.name.toLowerCase().includes('health')) {
        return "I'm sorry, I'm having trouble analyzing the animal health query right now due to high demand. Please try again in a few moments. If this is a medical emergency for your livestock, please contact a professional veterinarian immediately.";
      } else if (this.name.toLowerCase().includes('nutrition') || this.name.toLowerCase().includes('feed')) {
        return "I'm sorry, I'm having trouble generating the nutrition and feed plan right now. Please try again in a few moments. In the meantime, ensure your animal has continuous access to clean drinking water and a balanced mix of dry and green fodder.";
      } else if (this.name.toLowerCase().includes('weather')) {
        return "I'm sorry, I couldn't generate the weather and heat stress advisory right now. Please try again in a few moments. In the meantime, please monitor local forecasts and provide extra shade and ventilation if temperatures are high.";
      } else if (this.name.toLowerCase().includes('vaccin')) {
        return "I'm sorry, I couldn't retrieve the vaccination and deworming schedule right now. Please try again in a few moments. You can inspect active dates manually in the Animal Profile management tab.";
      } else {
        return `I'm sorry, the ${this.name} is currently experiencing a temporary connection issue. Please wait a moment and try again.`;
      }
    }

    return responseText || `I'm sorry, the ${this.name} did not generate a response. Please try again.`;
  }
}

