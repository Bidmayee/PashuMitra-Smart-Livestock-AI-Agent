import { IntentService } from '../services/intentService';
import { AnimalService, AnimalProfile } from '../services/animalService';
import { WeatherService } from '../services/weatherService';
import { Agent, sharedSessionService } from './baseAgent';
import { healthAgent, nutritionAgent, weatherAgent, vaccinationAgent } from './specialists';

const intentService = new IntentService();
const animalService = new AnimalService();
const weatherService = new WeatherService();

export interface CoordinatorResponse {
  reply: string;
}

export class CoordinatorAgent {
  private generalAgent: Agent;
  private animalProfileAgent: Agent;

  constructor() {
    const defaultInstruction = 
      "You are PashuMitra Coordinator Agent, a helpful, experienced veterinary assistant and chatbot for the PashuMitra application. " +
      "Answer the farmer's question directly, clearly, and concisely. If they ask about PashuMitra's capabilities, " +
      "explain that you can help with Health Assessments, Feed & Nutrition Planning, Weather & Heat Stress advice, " +
      "and Vaccination/Deworming reminders.";
      
    const animalProfileInstruction = 
      "You are PashuMitra Coordinator Agent, a helpful, experienced veterinary assistant for the PashuMitra application. " +
      "Your task is to help the user manage their animal profiles. The user has access to an Animal Profile management system " +
      "in the application where they can register, view, edit, or delete animals. Answer their question clearly and guide them on " +
      "how to manage their animal profiles or present the animal's profile info if provided.";

    this.generalAgent = new Agent('Coordinator_General_Agent', defaultInstruction, 'Handles general agricultural queries');
    this.animalProfileAgent = new Agent('Coordinator_Profile_Agent', animalProfileInstruction, 'Handles animal profile queries');
  }

  /**
   * Scans a message for capitalized words to detect potential animal names
   * that are not in our database of common English words.
   */
  private extractPotentialName(message: string, registeredNames: string[]): string | null {
    if (/continue/i.test(message) || /without/i.test(message)) {
      return null;
    }

    const commonWords = new Set([
      'my', 'the', 'our', 'this', 'that', 'these', 'those', 'is', 'has', 'have', 'had', 'does', 'do', 
      'did', 'was', 'were', 'cow', 'buffalo', 'goat', 'sheep', 'cattle', 'livestock', 'animal', 'farm', 
      'vet', 'doctor', 'hello', 'hi', 'hey', 'please', 'what', 'how', 'when', 'why', 'where', 'who', 
      'if', 'then', 'else', 'or', 'and', 'but', 'for', 'with', 'at', 'by', 'from', 'in', 'on', 'to', 'of',
      'i', 'you', 'he', 'she', 'they', 'we', 'it', 'me', 'him', 'her', 'us', 'them', 'am', 'are', 'be', 
      'been', 'being', 'can', 'could', 'should', 'would', 'may', 'might', 'must', 'shall', 'will', 'no', 
      'not', 'yes', 'okay', 'ok', 'farmer', 'assistant', 'assessment', 'report', 'health', 'condition', 
      'treatment', 'emergency', 'profile', 'symptom', 'symptoms', 'fever', 'cough', 'coughing', 'diarrhea', 
      'eating', 'appetite', 'low', 'dry', 'muzzle', 'milk', 'yield', 'breed'
    ]);

    const words = message.replace(/[^a-zA-Z\s]/g, '').split(/\s+/);
    
    for (const word of words) {
      if (!word) continue;
      
      const isCapitalized = /^[A-Z][a-z]*$/.test(word);
      const lower = word.toLowerCase();
      
      if (isCapitalized && !commonWords.has(lower) && !registeredNames.includes(lower)) {
        return word;
      }
    }

    return null;
  }

  public async coordinate(message: string): Promise<CoordinatorResponse> {
    console.log(`\n========================================`);
    console.log(`[Coordinator Request] Incoming User Message: "${message}"`);
    
    let intent = 'GENERAL';
    try {
      intent = intentService.detectIntent(message);
      console.log(`[Coordinator Flow] Detected Intent: ${intent}`);
    } catch (err) {
      console.error(`[Coordinator Flow Exception] Intent detection failed:`, err);
    }

    const sessionId = 'farmer-session';

    // Retrieve or initialize the session
    let session;
    try {
      session = await sharedSessionService.getSession({
        appName: 'PashuMitra',
        userId: 'farmer',
        sessionId
      }) || await sharedSessionService.createSession({
        appName: 'PashuMitra',
        userId: 'farmer',
        sessionId,
        state: {}
      });
    } catch (err) {
      console.error(`[Coordinator Flow Exception] Shared session initialization failed:`, err);
    }

    let matchedAnimal = null;
    let profileInfo = '';

    // Only search for animal profile / perform name checks if intent requires it
    if (intent === 'HEALTH' || intent === 'FEED' || intent === 'VACCINATION' || intent === 'ANIMAL_PROFILE') {
      let animals: AnimalProfile[] = [];
      try {
        animals = await animalService.getAll();
      } catch (err) {
        console.error(`[Coordinator Flow Exception] Animal list retrieval failed:`, err);
      }
      const registeredNames = animals.map(a => a.name.toLowerCase());

      // 1. Try to find a registered animal explicitly named in the message
      for (const animal of animals) {
        const regex = new RegExp(`\\b${animal.name}\\b`, 'i');
        if (regex.test(message)) {
          matchedAnimal = animal;
          if (session) {
            session.state.selectedAnimalId = animal.id; // Save to session memory
          }
          console.log(`[Coordinator Flow] Explicitly mentioned animal matched: ${animal.name} (${animal.id})`);
          break;
        }
      }

      // 2. If no animal name is found, check if a previous one was selected,
      // and reuse it if the message references it (e.g. she, it, cow, buffalo, deworming, vaccine)
      if (!matchedAnimal && session && session.state.selectedAnimalId) {
        const hasFollowUpReference = /\b(she|her|it|this|that|cow|buffalo|animal|they|them|him|his)\b/i.test(message) ||
                                     /vaccin|deworm|sick|feed|diet|milk/i.test(message);
        if (hasFollowUpReference) {
          const savedId = session.state.selectedAnimalId as string;
          matchedAnimal = animals.find(a => a.id === savedId || a.tagNumber === savedId) || null;
          if (matchedAnimal) {
            console.log(`[Coordinator Flow] Reused previously selected animal from session state: ${matchedAnimal.name} (${matchedAnimal.id}) via pronoun/reference match.`);
          }
        }
      }

      if (matchedAnimal) {
        profileInfo = `
[ANIMAL PROFILE CONTEXT]
The user is asking about the following registered animal in their farm:
- Name: ${matchedAnimal.name}
- Animal ID / Tag Number: ${matchedAnimal.id}
- Animal Type: ${matchedAnimal.animalType}
- Breed: ${matchedAnimal.breed}
- Gender: ${matchedAnimal.gender}
- Age: ${matchedAnimal.age} years
- Weight: ${matchedAnimal.weight} kg
- Color: ${matchedAnimal.color}
- Owner Name: ${matchedAnimal.ownerName}
- Farm Name: ${matchedAnimal.farmName}
- Date of Birth: ${matchedAnimal.dateOfBirth}
- Vaccination History: ${matchedAnimal.vaccinationHistory.join(', ') || 'None'}
- Deworming History: ${matchedAnimal.dewormingHistory.join(', ') || 'None'}
- Medical History: ${matchedAnimal.medicalHistory.join(', ') || 'None'}
- Milk Production: ${matchedAnimal.milkProduction ? matchedAnimal.milkProduction + ' Liters/Day' : 'N/A'}
- Pregnancy Status: ${matchedAnimal.pregnancyStatus}
- Notes: ${matchedAnimal.notes}
- Next Vaccination Date: ${matchedAnimal.nextVaccinationDate || 'Not set'}
- Next Deworming Date: ${matchedAnimal.nextDewormingDate || 'Not set'}

Include this profile context inside the report. Customize weather/feed/health/vaccination recommendations specifically for this animal's characteristics.
`;
      } else {
        const potentialName = this.extractPotentialName(message, registeredNames);
        if (potentialName) {
          console.log(`[Coordinator Flow] Name detected but not registered: ${potentialName}`);
          return {
            reply: `I noticed you mentioned **${potentialName}**, but I couldn't find their profile in your registered animals list. Would you like to register **${potentialName}** first in the Animal Profile tab, or should we continue the assessment without their profile details?`
          };
        }
      }
    }

    let reply = '';
    try {
      switch (intent) {
        case 'HEALTH':
          console.log(`[Coordinator Flow] Routing to Health Agent...`);
          reply = await healthAgent.run(message, profileInfo, sessionId);
          break;
        case 'FEED':
          console.log(`[Coordinator Flow] Routing to Nutrition Agent...`);
          reply = await nutritionAgent.run(message, profileInfo, sessionId);
          break;
        case 'WEATHER': {
          console.log(`[Coordinator Flow] Routing to Weather Agent...`);
          const weather = await weatherService.getCurrentWeather();
          console.log(`[Coordinator Flow] Weather Service returned: temp=${weather.temperature}, humidity=${weather.humidity}`);
          const weatherContext = `
[REAL-TIME WEATHER METRICS]
- Current Temperature: ${weather.temperature}°C
- Current Relative Humidity: ${weather.humidity}%
- Current Wind Speed: ${weather.windSpeed} km/h
- Current Precipitation: ${weather.precipitation} mm
- Location: Karnal agricultural region (Dairy Hub)
`;
          const combinedContext = profileInfo ? `${profileInfo}\n\n${weatherContext}` : weatherContext;
          reply = await weatherAgent.run(message, combinedContext, sessionId);
          break;
        }
        case 'VACCINATION':
          console.log(`[Coordinator Flow] Routing to Vaccination Agent...`);
          reply = await vaccinationAgent.run(message, profileInfo, sessionId);
          break;
        case 'ANIMAL_PROFILE': {
          console.log(`[Coordinator Flow] Routing to Animal Profile Agent...`);
          reply = await this.animalProfileAgent.run(message, profileInfo, sessionId);
          break;
        }
        case 'GENERAL':
        default: {
          console.log(`[Coordinator Flow] Routing to Coordinator General Agent...`);
          reply = await this.generalAgent.run(message, undefined, sessionId);
          break;
        }
      }
    } catch (err: any) {
      console.error(`[Coordinator Flow Exception] Exception caught in routing/agent execution:`, err);
      reply = "I'm sorry, I'm having trouble routing your request right now. Please try again in a few moments.";
    }

    console.log(`[Coordinator Flow] Successfully coordinated response (length: ${reply.length})`);
    console.log(`========================================\n`);

    return { reply };
  }
}


