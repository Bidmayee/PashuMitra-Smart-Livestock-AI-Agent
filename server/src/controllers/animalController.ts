import { Request, Response, NextFunction } from 'express';
import { AnimalService } from '../services/animalService';

const animalService = new AnimalService();

export class AnimalController {
  /**
   * GET /api/animals
   */
  public async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const animals = await animalService.getAll();
      res.json(animals);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/animals/:id
   */
  public async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const animal = await animalService.getById(id);
      
      if (!animal) {
        res.status(404).json({ error: `Animal with ID ${id} not found.` });
        return;
      }
      
      res.json(animal);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/animals
   */
  public async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, animalType, breed } = req.body;
      
      if (!name || typeof name !== 'string') {
        res.status(400).json({ error: 'Name field is required and must be a string.' });
        return;
      }

      const newAnimal = await animalService.create(req.body);
      res.status(201).json(newAnimal);
    } catch (error: any) {
      if (error?.message?.includes('already exists')) {
        res.status(409).json({ error: error.message });
      } else {
        next(error);
      }
    }
  }

  /**
   * PUT /api/animals/:id
   */
  public async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updatedAnimal = await animalService.update(id, req.body);
      res.json(updatedAnimal);
    } catch (error: any) {
      if (error?.message?.includes('not found')) {
        res.status(404).json({ error: error.message });
      } else {
        next(error);
      }
    }
  }

  /**
   * DELETE /api/animals/:id
   */
  public async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const success = await animalService.delete(id);
      
      if (!success) {
        res.status(404).json({ error: `Animal with ID ${id} not found.` });
        return;
      }
      
      res.json({ message: `Animal with ID ${id} was deleted successfully.` });
    } catch (error) {
      next(error);
    }
  }
}
