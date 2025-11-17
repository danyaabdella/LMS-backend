import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmissionData } from '../../types';
import { UpdateQuestionDto } from './dto/update-question.dto';

@Injectable()
export class QuizService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all questions for an exam
   */
  async getExamQuestions(examId: number, includeCorrect = false) {
    const questions = await this.prisma.question.findMany({
      where: { examId },
      select: {
        id: true,
        questionText: true,
        questionNumber: true,
        difficulty: true,
        answerExplanation: true,
        options: {
          orderBy: { optionNumber: 'asc' },
          select: {
            id: true,
            optionText: true,
            optionNumber: true,
            isCorrect: true,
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
      answerExplanation: q.answerExplanation,
      options: q.options.map(opt => ({
        id: opt.id,
        text: opt.optionText,
        number: opt.optionNumber,
        isCorrect: includeCorrect ? opt.isCorrect : undefined,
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

  async deleteQuestion(questionId: number) {
    // Ensure question exists
    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    // Remove dependent records
    await this.prisma.studentResponse.deleteMany({
      where: { questionId },
    });

    await this.prisma.questionOption.deleteMany({
      where: { questionId },
    });

    await this.prisma.question.delete({
      where: { id: questionId },
    });

    return { success: true };
  }

  async updateQuestion(questionId: number, data: UpdateQuestionDto) {
    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
      include: {
        options: true,
      },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    // Ensure at least one correct option
    if (!data.options.some(opt => opt.isCorrect)) {
      throw new BadRequestException('At least one option must be marked as correct');
    }

    // Update question
    await this.prisma.question.update({
      where: { id: questionId },
      data: {
        questionText: data.questionText,
        difficulty: data.difficulty || question.difficulty,
        answerExplanation: data.answerExplanation,
      },
    });

    // Update options (assumes existing options)
    for (const option of data.options) {
      await this.prisma.questionOption.update({
        where: { id: option.id },
        data: {
          optionText: option.text,
          isCorrect: option.isCorrect,
        },
      });
    }

    return { success: true };
  }
}























