import { Request, Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics.service';

export class AnalyticsController {
  async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await analyticsService.getDashboardData();
      res.json(data);
    } catch (error) {
      next(error);
    }
  }

  async trackVisit(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.body.userId ? parseInt(req.body.userId) : null;
      const pageName = req.body.pageName;

      if (!pageName) {
        return res.status(400).json({ error: 'Page name is required' });
      }

      await analyticsService.trackPageVisit(userId, pageName);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }
}

export const analyticsController = new AnalyticsController();


