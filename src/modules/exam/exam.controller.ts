import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  Body,
  BadRequestException,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ExamService } from './exam.service';

const allowedMimeTypes = [
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'application/pdf',
  'text/plain',
];

@Controller('exams')
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Get()
  async getAllExams() {
    return await this.examService.getAllExams();
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        if (allowedMimeTypes.includes(file.mimetype)) cb(null, true);
        else cb(new BadRequestException('Invalid file type'), false);
      },
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  async uploadExam(
    @UploadedFile() file: Express.Multer.File,
    @Body('examName') examName: string,
    @Body('userId', ParseIntPipe) userId: number,
  ) {
    return this.examService.uploadExam(file, examName, userId);
  }

  @Patch(':id')
  async updateExam(
    @Param('id', ParseIntPipe) id: number,
    @Body('name') name: string,
  ) {
    return this.examService.updateExam(id, { name });
  }

  @Delete(':id')
  async deleteExam(@Param('id', ParseIntPipe) id: number) {
    return this.examService.deleteExam(id);
  }
}
