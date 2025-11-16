import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller';

export const analyticsRoutes = Router();

analyticsRoutes.get(
  '/dashboard',
  analyticsController.getDashboard.bind(analyticsController)
);
analyticsRoutes.post(
  '/track',
  analyticsController.trackVisit.bind(analyticsController)
);


