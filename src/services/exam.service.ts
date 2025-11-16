import prisma from '../config/database';
import { parseMCQFile, validateMCQ } from '../utils/fileParser';
import { AppError } from '../middleware/errorHandler';

export class ExamService {
  /**
   * Get all exams with question counts
   */
  async getAllExams() {
    const exams = await prisma.exam.findMany({
      include: {
        _count: {
          select: { questions: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return exams.map((exam) => ({
      id: exam.id,
      name: exam.name,
      fileName: exam.fileName,
      status: exam.status,
      questionCount: exam._count.questions,
      createdAt: exam.createdAt,
    }));
  }

  /**
   * Upload and parse MCQ file
   */
  async uploadExam(
    file: Express.Multer.File | undefined,
    examName: string,
    createdBy: number
  ) {
    if (!file || !examName) {
      throw new AppError('File and exam name are required', 400);
    }

    // Parse file
    const parsed = await parseMCQFile(file);
    
    if (!validateMCQ(parsed)) {
      throw new AppError('Invalid MCQ format', 400);
    }

    // Create exam in database
    const exam = await prisma.exam.create({
      data: {
        name: examName,
        fileName: file.originalname,
        createdBy,
        status: 'processing',
      },
    });

    // Insert questions and options
    for (let i = 0; i < parsed.questions.length; i++) {
      const q = parsed.questions[i];

      await prisma.question.create({
        data: {
          examId: exam.id,
          questionText: q.question,
          questionNumber: i + 1,
          difficulty: 'medium',
          options: {
            create: q.options.map((option, index) => ({
              optionText: option,
              optionNumber: index,
              isCorrect: index === q.correctAnswer,
            })),
          },
        },
      });
    }

    // Update exam status to published
    await prisma.exam.update({
      where: { id: exam.id },
      data: { status: 'published' },
    });

    return {
      success: true,
      examId: exam.id,
      questionCount: parsed.questions.length,
    };
  }
}

export const examService = new ExamService();

