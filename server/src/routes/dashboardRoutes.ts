import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController';

const router = Router();
const dashboardController = new DashboardController();

// GET /dashboard/intelligence
router.get('/dashboard/intelligence', (req, res, next) => dashboardController.getIntelligence(req, res, next));

// POST /dashboard/milk-log
router.post('/dashboard/milk-log', (req, res, next) => dashboardController.addMilkLog(req, res, next));

export default router;
