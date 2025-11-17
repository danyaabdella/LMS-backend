import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  BadRequestException,
  ParseIntPipe,
  Query,
  Delete,
  Patch,
} from '@nestjs/common';
import { QuizService } from './quiz.service';
import { UpdateQuestionDto } from './dto/update-question.dto';

@Controller('quizzes')
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get(':examId/questions')
  async getExamQuestions(
    @Param('examId', ParseIntPipe) examId: number,
    @Query('includeCorrect') includeCorrect?: string,
  ) {
    if (isNaN(examId)) {
      throw new BadRequestException('Invalid exam ID');
    }

    const shouldIncludeCorrect = includeCorrect === 'true';
    return await this.quizService.getExamQuestions(examId, shouldIncludeCorrect);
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

  @Delete('questions/:id')
  async deleteQuestion(@Param('id', ParseIntPipe) id: number) {
    return this.quizService.deleteQuestion(id);
  }

  @Patch('questions/:id')
  async updateQuestion(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateQuestionDto,
  ) {
    return this.quizService.updateQuestion(id, body);
  }
}























