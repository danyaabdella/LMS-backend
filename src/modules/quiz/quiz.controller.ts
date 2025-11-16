import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  BadRequestException,
  ParseIntPipe,
} from '@nestjs/common';
import { QuizService } from './quiz.service';

@Controller('quizzes')
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get(':examId/questions')
  async getExamQuestions(@Param('examId', ParseIntPipe) examId: number) {
    if (isNaN(examId)) {
      throw new BadRequestException('Invalid exam ID');
    }

    return await this.quizService.getExamQuestions(examId);
  }

  @Post('submit')
  async submitQuiz(@Body() data: {
    examId: number;
    studentId: number;
    answers: Record<string, number>;
    durationSeconds: number;
  }) {
    if (!data.examId || !data.studentId || !data.answers) {
      throw new BadRequestException('Missing required fields');
    }

    return await this.quizService.submitQuiz(data);
  }
}
















