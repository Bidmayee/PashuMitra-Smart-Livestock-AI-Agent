import axios from 'axios';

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

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Fetches the intelligence metrics for the dashboard.
 */
export const getDashboardIntelligence = async (): Promise<DashboardData> => {
  const response = await api.get<DashboardData>('/api/dashboard/intelligence');
  return response.data;
};

/**
 * Logs a new cumulative milk production yield.
 */
export const addMilkLog = async (yieldValue: number): Promise<MilkLog[]> => {
  const response = await api.post<MilkLog[]>('/api/dashboard/milk-log', { yieldValue });
  return response.data;
};
