import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { SubmissionData } from '../types';

export class QuizService {
  /**
   * Get all questions for an exam
   */
  async getExamQuestions(examId: number) {
    const questions = await prisma.question.findMany({
      where: { examId },
      include: {
        options: {
          orderBy: { optionNumber: 'asc' },
          select: {
            id: true,
            optionText: true,
            optionNumber: true,
            // Don't expose isCorrect to students
          },
        },
      },
      orderBy: { questionNumber: 'asc' },
    });

    return questions.map(q => ({
      id: q.id,
      questionText: q.questionText,
      questionNumber: q.questionNumber,
      difficulty: q.difficulty,
      options: q.options.map(opt => ({
        id: opt.id,
        text: opt.optionText,
        number: opt.optionNumber,
      })),
    }));
  }

  /**
   * Submit quiz answers and calculate score
   */
  async submitQuiz(data: SubmissionData) {
    const { examId, studentId, answers, durationSeconds } = data;

    // Create quiz attempt
    const attempt = await prisma.quizAttempt.create({
      data: {
        examId,
        studentId,
        durationSeconds,
      },
    });

    // Process each answer
    let correctCount = 0;
    const questionIds = Object.keys(answers).map(Number);

    for (const [questionIdStr, selectedOptionId] of Object.entries(answers)) {
      const questionId = parseInt(questionIdStr);

      // Get correct option for this question
      const correctOption = await prisma.questionOption.findFirst({
        where: {
          questionId,
          isCorrect: true,
        },
      });

      if (!correctOption) {
        throw new AppError(`No correct answer found for question ${questionId}`, 400);
      }

      const isCorrect = correctOption.id === selectedOptionId;
      if (isCorrect) correctCount++;

      // Store response
      await prisma.studentResponse.create({
        data: {
          quizAttemptId: attempt.id,
          questionId,
          selectedOptionId,
          isCorrect,
        },
      });
    }

    // Calculate score
    const totalQuestions = questionIds.length;
    const score = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

    // Update attempt with score
    const updatedAttempt = await prisma.quizAttempt.update({
      where: { id: attempt.id },
      data: {
        score,
        correctAnswers: correctCount,
        totalQuestions,
        submittedAt: new Date(),
      },
    });

    return {
      success: true,
      score: Math.round(score),
      correct: correctCount,
      total: totalQuestions,
    };
  }
}

export const quizService = new QuizService();


