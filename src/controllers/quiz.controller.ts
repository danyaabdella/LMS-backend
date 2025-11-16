import { Request, Response, NextFunction } from 'express';
import { quizService } from '../services/quiz.service';
import { AppError } from '../middleware/errorHandler';

export class QuizController {
  async getExamQuestions(req: Request, res: Response, next: NextFunction) {
    try {
      const examId = parseInt(req.params.examId);

      if (isNaN(examId)) {
        throw new AppError('Invalid exam ID', 400);
      }

      const questions = await quizService.getExamQuestions(examId);
      res.json(questions);
    } catch (error) {
      next(error);
    }
  }

  async submitQuiz(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;

      if (!data.examId || !data.studentId || !data.answers) {
        throw new AppError('Missing required fields', 400);
      }

      const result = await quizService.submitQuiz(data);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const quizController = new QuizController();


