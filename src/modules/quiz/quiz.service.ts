import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmissionData } from '../../types';

@Injectable()
export class QuizService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all questions for an exam
   */
  async getExamQuestions(examId: number) {
    const questions = await this.prisma.question.findMany({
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
    const attempt = await this.prisma.quizAttempt.create({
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
      const correctOption = await this.prisma.questionOption.findFirst({
        where: {
          questionId,
          isCorrect: true,
        },
      });

      if (!correctOption) {
        throw new BadRequestException(`No correct answer found for question ${questionId}`);
      }

      const isCorrect = correctOption.id === selectedOptionId;
      if (isCorrect) correctCount++;

      // Store response
      await this.prisma.studentResponse.create({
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
    await this.prisma.quizAttempt.update({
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
















