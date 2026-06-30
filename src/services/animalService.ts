import axios from 'axios';

export interface Animal {
  id: string; // Tag ID
  name: string;
  species: 'Cow' | 'Buffalo';
  breed: string;
  age: number; // years
  weight: number; // kg
  milkYield: number; // L/day
  healthStatus: 'Healthy' | 'Monitoring' | 'Under Treatment';
  lactationCycle: number;
  lastVetVisit: string;
  nextVaccinationDate: string;
  nextDewormingDate: string;
}

// Create an Axios client reading the base URL from Vite's environment variables
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Maps a backend animal profile to the frontend animal model.
 */
const mapToFrontend = (backend: any): Animal => ({
  id: backend.id || backend.tagNumber,
  name: backend.name,
  species: backend.animalType === 'Buffalo' ? 'Buffalo' : 'Cow',
  breed: backend.breed,
  age: backend.age,
  weight: backend.weight,
  milkYield: backend.milkProduction || 0,
  healthStatus: backend.healthStatus || 'Healthy',
  lactationCycle: backend.lactationCycle || 1,
  lastVetVisit: backend.lastVetVisit || new Date().toISOString().split('T')[0],
  nextVaccinationDate: backend.nextVaccinationDate || new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  nextDewormingDate: backend.nextDewormingDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
});

/**
 * Maps a frontend animal model to the backend profile model.
 */
const mapToBackend = (frontend: Partial<Animal>): any => {
  const result: any = {};
  if (frontend.id) {
    result.id = frontend.id;
    result.tagNumber = frontend.id;
  }
  if (frontend.name) result.name = frontend.name;
  if (frontend.species) result.animalType = frontend.species;
  if (frontend.breed) result.breed = frontend.breed;
  if (frontend.age) result.age = frontend.age;
  if (frontend.weight) result.weight = frontend.weight;
  if (frontend.milkYield !== undefined) result.milkProduction = frontend.milkYield;
  if (frontend.healthStatus) result.healthStatus = frontend.healthStatus;
  if (frontend.lactationCycle) result.lactationCycle = frontend.lactationCycle;
  if (frontend.lastVetVisit) result.lastVetVisit = frontend.lastVetVisit;
  if (frontend.nextVaccinationDate) result.nextVaccinationDate = frontend.nextVaccinationDate;
  if (frontend.nextDewormingDate) result.nextDewormingDate = frontend.nextDewormingDate;
  return result;
};

/**
 * Fetches all animal profiles from the database.
 */
export const getAnimals = async (): Promise<Animal[]> => {
  const response = await api.get<any[]>('/api/animals');
  return response.data.map(mapToFrontend);
};

/**
 * Fetches a single animal profile by ID.
 */
export const getAnimalById = async (id: string): Promise<Animal> => {
  const response = await api.get<any>(`/api/animals/${id}`);
  return mapToFrontend(response.data);
};

/**
 * Registers/Creates a new animal profile.
 */
export const createAnimal = async (animalData: Omit<Animal, 'id' | 'nextVaccinationDate' | 'nextDewormingDate'> & { id?: string, nextVaccinationDate?: string, nextDewormingDate?: string }): Promise<Animal> => {
  const payload = mapToBackend(animalData);
  const response = await api.post<any>('/api/animals', payload);
  return mapToFrontend(response.data);
};

/**
 * Updates an existing animal profile.
 */
export const updateAnimal = async (id: string, updates: Partial<Animal>): Promise<Animal> => {
  const payload = mapToBackend(updates);
  const response = await api.put<any>(`/api/animals/${id}`, payload);
  return mapToFrontend(response.data);
};

/**
 * Deletes an animal profile by ID.
 */
export const deleteAnimal = async (id: string): Promise<void> => {
  await api.delete(`/api/animals/${id}`);
};
