import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { parseMCQFile, validateMCQ } from '../../utils/fileParser';
import { Express } from 'express';

@Injectable()
export class ExamService {
  constructor(private prisma: PrismaService) {}

  async getAllExams() {
    const exams = await this.prisma.exam.findMany({
      include: { _count: { select: { questions: true } } },
      orderBy: { createdAt: 'desc' },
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

  async uploadExam(file: Express.Multer.File, examName: string, createdBy: number) {
    if (!file || !examName) throw new BadRequestException('File and exam name required');

    const parsed = await parseMCQFile(file);
    if (!validateMCQ(parsed)) throw new BadRequestException('Invalid MCQ format');

    const exam = await this.prisma.exam.create({
      data: {
        name: examName,
        fileName: file.originalname,
        createdBy,
        status: 'processing',
      },
    });

    for (let i = 0; i < parsed.questions.length; i++) {
      const q = parsed.questions[i];

      await this.prisma.question.create({
        data: {
          examId: exam.id,
          questionText: q.question,
          questionNumber: i + 1,
          difficulty: 'medium',
          options: {
            create: q.options.map((option, idx) => ({
              optionText: option,
              optionNumber: idx,
              isCorrect: idx === q.correctAnswer,
            })),
          },
        },
      });
    }

    await this.prisma.exam.update({
      where: { id: exam.id },
      data: { status: 'published' },
    });

    return { success: true, examId: exam.id, questionCount: parsed.questions.length };
  }

  // UPDATE EXAM
  async updateExam(id: number, data: { name?: string }) {
    const exam = await this.prisma.exam.findUnique({ where: { id } });
    if (!exam) throw new NotFoundException('Exam not found');

    return this.prisma.exam.update({
      where: { id },
      data,
    });
  }

  // DELETE EXAM
  async deleteExam(id: number) {
    const exam = await this.prisma.exam.findUnique({ where: { id } });
    if (!exam) throw new NotFoundException('Exam not found');

    // Delete options → questions → exam
    await this.prisma.questionOption.deleteMany({
      where: { question: { examId: id } },
    });

    await this.prisma.question.deleteMany({ where: { examId: id } });

    await this.prisma.exam.delete({ where: { id } });

    return { success: true };
  }
}





