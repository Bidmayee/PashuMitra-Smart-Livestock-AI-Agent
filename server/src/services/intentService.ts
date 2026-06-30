export type UserIntent = 'HEALTH' | 'FEED' | 'WEATHER' | 'VACCINATION' | 'ANIMAL_PROFILE' | 'GENERAL';

export class IntentService {
  /**
   * Classifies the user message into one of the 6 intents:
   * HEALTH, FEED, WEATHER, VACCINATION, ANIMAL_PROFILE, GENERAL
   */
  public detectIntent(message: string): UserIntent {
    const text = message.toLowerCase();

    // 1. WEATHER checks
    if (
      text.includes('weather') ||
      text.includes('heat stress') ||
      text.includes('graze') ||
      text.includes('grazing') ||
      text.includes('temperature') ||
      text.includes('rain') ||
      text.includes('precipitation') ||
      text.includes('hot') ||
      text.includes('cold') ||
      text.includes('wind') ||
      text.includes('humidity') ||
      text.includes('precautions today') ||
      text.includes('weather precaution')
    ) {
      return 'WEATHER';
    }

    // 2. VACCINATION checks
    if (
      text.includes('vaccin') ||
      text.includes('deworm') ||
      text.includes('shot') ||
      text.includes('immuniz') ||
      text.includes('dose') ||
      text.includes('injection')
    ) {
      return 'VACCINATION';
    }

    // 3. FEED checks
    if (
      text.includes('feed') ||
      text.includes('nutrition') ||
      text.includes('diet') ||
      text.includes('ration') ||
      text.includes('fodder') ||
      text.includes('eat')
    ) {
      return 'FEED';
    }

    // 4. ANIMAL_PROFILE checks
    if (
      text.includes('register') ||
      text.includes('profile') ||
      text.includes('animals') ||
      text.includes('herd') ||
      text.includes('edit animal') ||
      text.includes('delete animal') ||
      text.includes('show my animals')
    ) {
      return 'ANIMAL_PROFILE';
    }

    // 5. HEALTH checks
    if (
      text.includes('sick') ||
      text.includes('ill') ||
      text.includes('disease') ||
      text.includes('fever') ||
      text.includes('cough') ||
      text.includes('diarrhea') ||
      text.includes('appetite') ||
      text.includes('pain') ||
      text.includes('bloat') ||
      text.includes('injury') ||
      text.includes('wound') ||
      text.includes('mastitis') ||
      text.includes('limp') ||
      text.includes('lethargy') ||
      text.includes('veterinary') ||
      text.includes('vet') ||
      text.includes('diagnos') ||
      text.includes('symptom')
    ) {
      return 'HEALTH';
    }

    // 6. GENERAL fallback
    return 'GENERAL';
  }
}
