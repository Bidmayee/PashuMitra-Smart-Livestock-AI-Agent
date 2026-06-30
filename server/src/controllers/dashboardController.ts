import { Request, Response, NextFunction } from 'express';
import { DashboardService } from '../services/dashboardService';

const dashboardService = new DashboardService();

export class DashboardController {
  /**
   * GET /api/dashboard/intelligence
   */
  public async getIntelligence(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await dashboardService.getDashboardData();
      res.json(data);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/dashboard/milk-log
   */
  public async addMilkLog(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { yieldValue } = req.body;

      if (yieldValue === undefined || isNaN(Number(yieldValue))) {
        res.status(400).json({ error: 'yieldValue field is required and must be a number.' });
        return;
      }

      const updatedLogs = await dashboardService.addMilkLog(parseFloat(yieldValue));
      res.status(201).json(updatedLogs);
    } catch (error) {
      next(error);
    }
  }
}
