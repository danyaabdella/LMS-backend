import {
  Controller,
  Get,
  Post,
  Body,
  BadRequestException,
  ParseIntPipe,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  async getDashboard() {
    return await this.analyticsService.getDashboardDataWithGeography();
  }

  @Post('track')
  async trackVisit(
    @Body('userId') userId: number | null,
    @Body('pageName') pageName: string,
  ) {
    if (!pageName) {
      throw new BadRequestException('Page name is required');
    }

    const parsedUserId = userId ? parseInt(String(userId)) : null;
    await this.analyticsService.trackPageVisit(parsedUserId, pageName);
    return { success: true };
  }
}













