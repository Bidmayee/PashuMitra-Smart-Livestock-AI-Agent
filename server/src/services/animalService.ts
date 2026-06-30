import fs from 'fs';
import path from 'path';

export interface AnimalProfile {
  id: string; // Tag ID
  name: string;
  animalType: string;
  breed: string;
  gender: string;
  age: number;
  weight: number;
  color: string;
  ownerName: string;
  farmName: string;
  tagNumber: string;
  dateOfBirth: string;
  vaccinationHistory: string[];
  dewormingHistory: string[];
  medicalHistory: string[];
  milkProduction?: number;
  pregnancyStatus: string;
  notes: string;
  healthStatus?: string;
  lactationCycle?: number;
  lastVetVisit?: string;
  nextVaccinationDate?: string;
  nextDewormingDate?: string;
}

export class AnimalService {
  private filePath: string;

  constructor() {
    this.filePath = path.join(__dirname, '../../data/animals.json');
    this.ensureDatabaseExists();
  }

  private ensureDatabaseExists(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), 'utf-8');
    }
  }

  private readDatabase(): AnimalProfile[] {
    this.ensureDatabaseExists();
    try {
      const data = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(data) as AnimalProfile[];
    } catch (error) {
      console.error('Error reading JSON database:', error);
      return [];
    }
  }

  private writeDatabase(data: AnimalProfile[]): void {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error writing to JSON database:', error);
    }
  }

  public async getAll(): Promise<AnimalProfile[]> {
    return this.readDatabase();
  }

  public async getById(id: string): Promise<AnimalProfile | null> {
    const db = this.readDatabase();
    const animal = db.find((item) => item.id === id || item.tagNumber === id);
    return animal || null;
  }

  public async create(profile: Omit<AnimalProfile, 'id'> & { id?: string }): Promise<AnimalProfile> {
    const db = this.readDatabase();
    const animalId = profile.id || profile.tagNumber || `PM-${Date.now()}`;

    const exists = db.some((item) => item.id === animalId);
    if (exists) {
      throw new Error(`Animal with ID ${animalId} already exists.`);
    }

    // Default dates calculation (6 months for vaccines, 3 months for deworming)
    const defaultVacDate = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const defaultDewormDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const newProfile: AnimalProfile = {
      ...profile,
      id: animalId,
      tagNumber: profile.tagNumber || animalId,
      gender: profile.gender || 'Female',
      color: profile.color || 'Brown',
      ownerName: profile.ownerName || 'Farmer',
      farmName: profile.farmName || 'PashuMitra Farm',
      dateOfBirth: profile.dateOfBirth || new Date().toISOString().split('T')[0],
      vaccinationHistory: profile.vaccinationHistory || [],
      dewormingHistory: profile.dewormingHistory || [],
      medicalHistory: profile.medicalHistory || [],
      pregnancyStatus: profile.pregnancyStatus || 'No',
      notes: profile.notes || '',
      healthStatus: profile.healthStatus || 'Healthy',
      lactationCycle: profile.lactationCycle !== undefined ? profile.lactationCycle : 1,
      lastVetVisit: profile.lastVetVisit || new Date().toISOString().split('T')[0],
      nextVaccinationDate: profile.nextVaccinationDate || defaultVacDate,
      nextDewormingDate: profile.nextDewormingDate || defaultDewormDate,
    };

    db.push(newProfile);
    this.writeDatabase(db);
    return newProfile;
  }

  public async update(id: string, updates: Partial<AnimalProfile>): Promise<AnimalProfile> {
    const db = this.readDatabase();
    const index = db.findIndex((item) => item.id === id || item.tagNumber === id);

    if (index === -1) {
      throw new Error(`Animal with ID ${id} not found.`);
    }

    const existing = db[index];
    const updatedProfile: AnimalProfile = {
      ...existing,
      ...updates,
      id: existing.id,
      tagNumber: updates.tagNumber || existing.tagNumber,
    };

    db[index] = updatedProfile;
    this.writeDatabase(db);
    return updatedProfile;
  }

  public async delete(id: string): Promise<boolean> {
    const db = this.readDatabase();
    const initialLength = db.length;
    const filtered = db.filter((item) => item.id !== id && item.tagNumber !== id);

    if (filtered.length === initialLength) {
      return false;
    }

    this.writeDatabase(filtered);
    return true;
  }
}
