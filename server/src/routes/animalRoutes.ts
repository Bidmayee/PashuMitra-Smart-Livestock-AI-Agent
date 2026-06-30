import { Router } from 'express';
import { AnimalController } from '../controllers/animalController';

const router = Router();
const animalController = new AnimalController();

// GET /animals
router.get('/animals', (req, res, next) => animalController.getAll(req, res, next));

// GET /animals/:id
router.get('/animals/:id', (req, res, next) => animalController.getById(req, res, next));

// POST /animals
router.post('/animals', (req, res, next) => animalController.create(req, res, next));

// PUT /animals/:id
router.put('/animals/:id', (req, res, next) => animalController.update(req, res, next));

// DELETE /animals/:id
router.delete('/animals/:id', (req, res, next) => animalController.delete(req, res, next));

export default router;
