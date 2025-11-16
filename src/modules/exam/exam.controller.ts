import {
  Controller,
  Get,
  Post,
  UseInterceptors,
  UploadedFile,
  Body,
  BadRequestException,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';
import { ExamService } from './exam.service';
import { memoryStorage } from 'multer';

const allowedMimeTypes = [
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/msword', // .doc
  'application/pdf', // .pdf
  'text/plain', // .txt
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
        if (allowedMimeTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(
            new BadRequestException(
              'Invalid file type. Only .doc, .docx, .pdf, and .txt files are allowed.',
            ),
            false,
          );
        }
      },
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
      },
    }),
  )
  async uploadExam(
    @UploadedFile() file: Express.Multer.File,
    @Body('examName') examName: string,
    @Body('userId', ParseIntPipe) userId: number,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    if (!examName) {
      throw new BadRequestException('Exam name is required');
    }

    if (!userId || isNaN(userId)) {
      throw new BadRequestException('Valid user ID is required');
    }

    return await this.examService.uploadExam(file, examName, userId);
  }
}

