import fs from 'fs';
import path from 'path';
import { AnimalService } from './animalService';
import { WeatherService } from './weatherService';
import { Agent } from '../agents/baseAgent';

export interface MilkLog {
  day: string;
  yield: number;
}

export interface DashboardData {
  herdHealthScore: number;
  animalsRequiringAttention: string[];
  aiDailySummary: string;
  vaccinationStatus: {
    upToDate: number;
    dueSoon: number;
    overdue: number;
  };
  weatherRisk: {
    temperature: number;
    humidity: number;
    heatStressRisk: 'Low' | 'Moderate' | 'High';
  };
  milkProduction: {
    todayProduction: number;
    weeklyAverage: number;
    predictedProduction: number;
    history: MilkLog[];
  };
  aiRecommendations: string[];
}

const animalService = new AnimalService();
const weatherService = new WeatherService();

// Define a dedicated ADK agent for dashboard summary and recommendations
const dashboardAgent = new Agent(
  'Dashboard_Intelligence_Agent',
  "You are PashuMitra Dashboard Intelligence Agent, a specialized veterinary and farm management AI. " +
  "Analyze the provided farm metrics and generate: " +
  "1. A short, professional, and encouraging AI Daily Summary of the farm (maximum 3 sentences). " +
  "2. A list of exactly 3 concise, actionable AI Recommendations for the farmer (e.g. increase water, improve nutrition, vaccinate specific animals). " +
  "Format your output strictly as a JSON object with two keys: " +
  "'summary' (string) and 'recommendations' (array of strings). Do not include any other text or markdown block headers."
);

export class DashboardService {
  private filePath: string;

  constructor() {
    this.filePath = path.join(__dirname, '../../data/milkLogs.json');
    this.ensureDatabaseExists();
  }

  private ensureDatabaseExists(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      const initialLogs = [
        { day: 'Mon', yield: 145 },
        { day: 'Tue', yield: 152 },
        { day: 'Wed', yield: 149 },
        { day: 'Thu', yield: 162 },
        { day: 'Fri', yield: 158 },
        { day: 'Sat', yield: 165 },
        { day: 'Sun', yield: 171 },
      ];
      fs.writeFileSync(this.filePath, JSON.stringify(initialLogs, null, 2), 'utf-8');
    }
  }

  private readLogs(): MilkLog[] {
    this.ensureDatabaseExists();
    try {
      const data = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(data) as MilkLog[];
    } catch (error) {
      console.error('Error reading milk logs database:', error);
      return [];
    }
  }

  private writeLogs(data: MilkLog[]): void {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error writing milk logs:', error);
    }
  }

  private calculateTHI(temp: number, humidity: number): { thi: number; risk: 'Low' | 'Moderate' | 'High' } {
    const thi = (1.8 * temp + 32) - (0.55 - 0.0055 * humidity) * (1.8 * temp - 26);
    let risk: 'Low' | 'Moderate' | 'High' = 'Low';
    if (thi >= 79) {
      risk = 'High';
    } else if (thi >= 72) {
      risk = 'Moderate';
    }
    return { thi, risk };
  }

  public async getDashboardData(): Promise<DashboardData> {
    const animals = await animalService.getAll();
    const weather = await weatherService.getCurrentWeather();
    const milkLogs = this.readLogs();

    const today = new Date();
    const fourteenDaysLater = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    let sickCount = 0;
    let overdueVaccinesCount = 0;
    let overdueDewormingCount = 0;
    let vaccineUpToDate = 0;
    let vaccineDueSoon = 0;
    let vaccineOverdue = 0;

    const animalsRequiringAttention: string[] = [];

    // Analyze each animal's health and schedule
    for (const animal of animals) {
      const isHealthy = !animal.healthStatus || animal.healthStatus === 'Healthy';
      if (!isHealthy) {
        sickCount++;
        const concern = animal.notes || animal.medicalHistory.join(', ') || 'under veterinary review';
        animalsRequiringAttention.push(`${animal.name} is ${animal.healthStatus} (${concern}).`);
      }

      // Check vaccination status
      if (animal.nextVaccinationDate) {
        const vacDate = new Date(animal.nextVaccinationDate);
        if (vacDate < today) {
          overdueVaccinesCount++;
          vaccineOverdue++;
          animalsRequiringAttention.push(`${animal.name} requires vaccination (Overdue since ${animal.nextVaccinationDate}).`);
        } else if (vacDate <= fourteenDaysLater) {
          vaccineDueSoon++;
        } else {
          vaccineUpToDate++;
        }
      } else {
        vaccineUpToDate++;
      }

      // Check deworming status
      if (animal.nextDewormingDate) {
        const dewormDate = new Date(animal.nextDewormingDate);
        if (dewormDate < today) {
          overdueDewormingCount++;
          animalsRequiringAttention.push(`${animal.name} needs deworming (Overdue since ${animal.nextDewormingDate}).`);
        }
      }
    }

    // Weather risks & THI calculation
    const { risk: heatStressRisk } = this.calculateTHI(weather.temperature, weather.humidity);

    // Calculate Herd Health Score (0-100)
    // Sick animals: -12 points per sick animal
    // Overdue vaccines/dewormings: -6 points per overdue event
    // Weather heat stress: High = -12 points, Moderate = -4 points
    // Feed quality score: assumed base of 90 (good). If there are sick/attention animals, reduce feed score slightly
    const feedQuality = Math.max(75, 95 - (sickCount * 5));
    const healthDeductions = (sickCount * 12) + ((overdueVaccinesCount + overdueDewormingCount) * 6) + (heatStressRisk === 'High' ? 12 : (heatStressRisk === 'Moderate' ? 4 : 0));
    const herdHealthScore = Math.max(0, Math.min(100, Math.round((feedQuality + (100 - healthDeductions)) / 2)));

    // Milk Production
    const todayProduction = Math.round(animals.reduce((sum, animal) => sum + (animal.milkProduction || 0), 0) * 10) / 10;
    const weeklyAverage = milkLogs.length > 0
      ? Math.round((milkLogs.reduce((sum, log) => sum + log.yield, 0) / milkLogs.length) * 10) / 10
      : 0;

    // Milk yield prediction model: drops under heat stress and sickness
    const weatherFactor = heatStressRisk === 'High' ? 0.88 : (heatStressRisk === 'Moderate' ? 0.96 : 1.02);
    const healthFactor = animals.length > 0 ? (1 - (sickCount / animals.length) * 0.15) : 1.0;
    const predictedProduction = Math.round(todayProduction * weatherFactor * healthFactor * 10) / 10;

    // Run Gemini via ADK Agent to get AI Daily Summary & Recommendations
    const aiPrompt = `
Herd metrics:
- Total herd size: ${animals.length} animals (${animals.filter(a => a.animalType === 'Cow').length} Cows, ${animals.filter(a => a.animalType === 'Buffalo').length} Buffaloes)
- Herd Health Score: ${herdHealthScore}/100
- Animals requiring attention: ${sickCount} (${animals.filter(a => a.healthStatus !== 'Healthy').map(a => `${a.name} is ${a.healthStatus}`).join(', ')})
- Overdue vaccinations: ${overdueVaccinesCount}
- Overdue dewormings: ${overdueDewormingCount}
- Weather conditions: Temperature ${weather.temperature}°C, Humidity ${weather.humidity}%, Heat Stress Risk: ${heatStressRisk}
- Today's Milk Yield: ${todayProduction} L

Please generate the required Daily Summary and Recommendations. Ensure the JSON is valid and strictly matches:
{
  "summary": "AI summary goes here",
  "recommendations": ["Rec 1", "Rec 2", "Rec 3"]
}
`;

    let aiDailySummary = `Today's farm health score is ${herdHealthScore}/100. ${sickCount > 0 ? `${sickCount} animal(s) require veterinary follow-up.` : 'All animals are in good condition.'} ${heatStressRisk === 'High' ? 'High heat stress risk is expected today.' : 'Weather is safe for grazing.'}`;
    let aiRecommendations = [
      "Ensure all animals have constant access to fresh drinking water.",
      sickCount > 0 ? "Examine animals marked for attention." : "Maintain current feeding schedule.",
      heatStressRisk === 'High' ? "Provide adequate shade and ventilation in the barn." : "Optimal weather conditions for normal grazing."
    ];

    try {
      console.log("[Dashboard Service] Calling Gemini dashboard agent...");
      const resultText = await dashboardAgent.run(aiPrompt);
      const cleaned = resultText.replace(/```json/i, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.summary) aiDailySummary = parsed.summary;
      if (parsed.recommendations && Array.isArray(parsed.recommendations)) {
        // Ensure exactly 3 recommendations
        aiRecommendations = parsed.recommendations.slice(0, 3);
        while (aiRecommendations.length < 3) {
          aiRecommendations.push("Maintain balanced feed schedule.");
        }
      }
    } catch (err) {
      console.error("[Dashboard Service] Error calling Gemini dashboard agent, using fallback:", err);
    }

    return {
      herdHealthScore,
      animalsRequiringAttention,
      aiDailySummary,
      vaccinationStatus: {
        upToDate: vaccineUpToDate,
        dueSoon: vaccineDueSoon,
        overdue: vaccineOverdue,
      },
      weatherRisk: {
        temperature: weather.temperature,
        humidity: weather.humidity,
        heatStressRisk,
      },
      milkProduction: {
        todayProduction,
        weeklyAverage,
        predictedProduction,
        history: milkLogs,
      },
      aiRecommendations,
    };
  }

  public async addMilkLog(yieldValue: number): Promise<MilkLog[]> {
    const logs = this.readLogs();
    
    // Create new log with day name. In a real app we'd map to current day, 
    // but to align with the Mon-Sun slider, we'll map to 'Today' or find next day.
    // Let's call it 'Today' and shift out the oldest log.
    const newLog: MilkLog = { day: 'Today', yield: yieldValue };
    
    let updatedLogs = [...logs];
    if (updatedLogs.length >= 7) {
      updatedLogs = updatedLogs.slice(1);
    }
    updatedLogs.push(newLog);

    this.writeLogs(updatedLogs);
    return updatedLogs;
  }
}
