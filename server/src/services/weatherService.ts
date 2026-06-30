import axios from 'axios';

export interface WeatherData {
  temperature: number;      // °C
  humidity: number;         // %
  windSpeed: number;        // km/h
  precipitation: number;    // mm
  timestamp: string;
}

export class WeatherService {
  // Coordinates for Karnal, Haryana, India (Major Dairy and Agriculture Hub)
  private readonly latitude = 29.6857;
  private readonly longitude = 76.9905;

  /**
   * Fetches real-time weather information from Open-Meteo.
   * Falls back to a standard summer default if the call fails.
   */
  public async getCurrentWeather(): Promise<WeatherData> {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${this.latitude}&longitude=${this.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation`;
      
      const response = await axios.get(url, { timeout: 5000 });
      const current = response.data?.current;

      if (!current) {
        throw new Error('Invalid response structure from Open-Meteo');
      }

      return {
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        precipitation: current.precipitation,
        timestamp: current.time,
      };
    } catch (error) {
      console.error('Error fetching weather data from Open-Meteo, using fallback:', error);
      // Fallback to reasonable summer values for Haryana region
      return {
        temperature: 33.5,
        humidity: 62,
        windSpeed: 10.5,
        precipitation: 0.0,
        timestamp: new Date().toISOString(),
      };
    }
  }
}
