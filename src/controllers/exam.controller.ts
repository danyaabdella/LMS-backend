import { Request, Response, NextFunction } from 'express';
import { examService } from '../services/exam.service';
import { AppError } from '../middleware/errorHandler';

export class ExamController {
  async getAllExams(req: Request, res: Response, next: NextFunction) {
    try {
      const exams = await examService.getAllExams();
      res.json(exams);
    } catch (error) {
      next(error);
    }
  }

  async uploadExam(req: Request, res: Response, next: NextFunction) {
    try {

    console.log("📥 FILE RECEIVED:", req.file);
    console.log("📥 BODY RECEIVED:", req.body);
      const file = req.file;
      const examName = req.body.examName;
      const createdBy = parseInt(req.body.userId);

      if (!file) {
        throw new AppError('File is required', 400);
      }

      if (!examName) {
        throw new AppError('Exam name is required', 400);
      }

      if (!createdBy || isNaN(createdBy)) {
        throw new AppError('Valid user ID is required', 400);
      }

      const result = await examService.uploadExam(file, examName, createdBy);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const examController = new ExamController();


