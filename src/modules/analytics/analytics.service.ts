import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AnalyticsData } from '../../types';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Track page visit
   */
  async trackPageVisit(userId: number | null, pageName: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.pageAnalytic.upsert({
      where: {
        userId_pageName_visitDate: {
          userId: userId || 0,
          pageName,
          visitDate: today,
        },
      },
      update: {
        visitCount: {
          increment: 1,
        },
      },
      create: {
        userId: userId || undefined,
        pageName,
        visitDate: today,
        visitCount: 1,
      },
    });
  }

  /**
   * Get daily visits for the last N days
   */
  async getDailyVisits(days: number = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const visits = await this.prisma.pageAnalytic.groupBy({
      by: ['visitDate'],
      where: {
        visitDate: {
          gte: startDate,
        },
      },
      _count: {
        userId: true,
      },
      _sum: {
        visitCount: true,
      },
    });

    return visits.map(v => ({
      date: v.visitDate.toISOString().split('T')[0],
      uniqueVisitors: v._count.userId,
      totalVisits: v._sum.visitCount || 0,
    }));
  }

  /**
   * Get enrollment statistics
   */
  async getEnrollmentStats() {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);

    const enrollments = await this.prisma.enrollment.groupBy({
      by: ['enrolledAt'],
      where: {
        enrolledAt: {
          gte: startDate,
        },
      },
      _count: {
        id: true,
      },
    });

    return enrollments.map(e => ({
      date: e.enrolledAt.toISOString().split('T')[0],
      count: e._count.id,
    }));
  }

  /**
   * Get competition statistics
   */
  async getCompetitionStats() {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    startDate.setHours(0, 0, 0, 0);

    const participants = await this.prisma.competitionParticipant.count({
      where: {
        joinedAt: {
          gte: startDate,
        },
      },
    });

    return { participants };
  }

  /**
   * Get purchase statistics
   */
  async getPurchaseStats() {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);

    const purchases = await this.prisma.coursePurchase.groupBy({
      by: ['purchasedAt'],
      where: {
        purchasedAt: {
          gte: startDate,
        },
      },
      _count: {
        id: true,
      },
      _sum: {
        price: true,
      },
    });

    return purchases.map(p => ({
      date: p.purchasedAt.toISOString().split('T')[0],
      count: p._count.id,
      revenue: p._sum.price || 0,
    }));
  }

  /**
   * Get total students count
   */
  async getTotalStudents() {
    return await this.prisma.user.count({
      where: {
        role: 'student',
      },
    });
  }

  /**
   * Get complete analytics dashboard data
   */
  async getDashboardData(): Promise<AnalyticsData> {
    const [dailyVisits, enrollments, competition, purchases, totalStudents] = await Promise.all([
      this.getDailyVisits(7),
      this.getEnrollmentStats(),
      this.getCompetitionStats(),
      this.getPurchaseStats(),
      this.getTotalStudents(),
    ]);

    return {
      dailyVisits,
      enrollments,
      competition,
      purchases,
      totalStudents,
    };
  }

  /**
   * Get geographical distribution from user locations
   */
  async getGeographicalStats() {
    const users = await this.prisma.user.findMany({
      where: {
        geographicalLocation: {
          not: null,
        },
      },
      select: {
        geographicalLocation: true,
      },
    });

    // Group by country/region
    const locationMap = new Map<string, number>();
    
    users.forEach(user => {
      if (user.geographicalLocation) {
        // Extract country from location string (format: "City, Country" or "Country")
        const location = user.geographicalLocation;
        const parts = location.split(',');
        const country = parts.length > 1 ? parts[parts.length - 1].trim() : location.trim();
        
        locationMap.set(country, (locationMap.get(country) || 0) + 1);
      }
    });

    // Convert to array and sort by count
    const stats = Array.from(locationMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // Calculate total and percentages
    const total = stats.reduce((sum, stat) => sum + stat.value, 0);
    
    return stats.map(stat => ({
      name: stat.name,
      value: stat.value,
      percentage: total > 0 ? Math.round((stat.value / total) * 100) : 0,
    }));
  }

  /**
   * Get complete analytics dashboard data with geographical stats
   */
  async getDashboardDataWithGeography(): Promise<AnalyticsData & { geographicalData: Array<{ name: string; value: number; percentage: number }> }> {
    const [dailyVisits, enrollments, competition, purchases, totalStudents, geographicalData] = await Promise.all([
      this.getDailyVisits(7),
      this.getEnrollmentStats(),
      this.getCompetitionStats(),
      this.getPurchaseStats(),
      this.getTotalStudents(),
      this.getGeographicalStats(),
    ]);

    return {
      dailyVisits,
      enrollments,
      competition,
      purchases,
      totalStudents,
      geographicalData,
    };
  }
}













