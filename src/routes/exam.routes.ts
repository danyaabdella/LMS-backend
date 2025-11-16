import { Router } from 'express';
import { examController } from '../controllers/exam.controller';
import { upload } from '../middleware/upload';

export const examRoutes = Router();

examRoutes.get('/', examController.getAllExams.bind(examController));
examRoutes.post(
  '/upload',
  upload.single('file'),
  examController.uploadExam.bind(examController)
);


