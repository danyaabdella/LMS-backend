import { Router } from 'express';
import { quizController } from '../controllers/quiz.controller';

export const quizRoutes = Router();

quizRoutes.get(
  '/:examId/questions',
  quizController.getExamQuestions.bind(quizController)
);
quizRoutes.post('/submit', quizController.submitQuiz.bind(quizController));


