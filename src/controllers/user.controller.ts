import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';

export class UserController {
  async getCurrentUser(req: Request, res: Response, next: NextFunction) {
    try {
      // Assuming you have authentication middleware that sets req.user
      const userId = (req as any).user?.id;
      
      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await userService.getUserById(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      next(error);
    }
  }

  async getStudentCount(req: Request, res: Response, next: NextFunction) {
    try {
      const count = await userService.getStudentCount();
      res.json({ count });
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();


