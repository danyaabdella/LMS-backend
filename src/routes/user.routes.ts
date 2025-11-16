import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticateToken } from '../middleware/auth.middleware';

export const userRoutes = Router();
userRoutes.get('/me', authenticateToken, userController.getCurrentUser);
userRoutes.get('/count', userController.getStudentCount.bind(userController));


