import prisma from '../config/database';
import { AnalyticsData } from '../types';

export class AnalyticsService {
  /**
   * Track page visit
   */
  async trackPageVisit(userId: number | null, pageName: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await prisma.pageAnalytic.upsert({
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

    const visits = await prisma.pageAnalytic.groupBy({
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

    const enrollments = await prisma.enrollment.groupBy({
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

    const participants = await prisma.competitionParticipant.count({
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

    const purchases = await prisma.coursePurchase.groupBy({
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
    return await prisma.user.count({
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
   * Get geographical distribution (placeholder - would require location tracking)
   */
  async getGeographicalStats() {
    // This would require additional location tracking in the database
    // For now, return total users by role
    const stats = await prisma.user.groupBy({
      by: ['role'],
      _count: {
        id: true,
      },
    });

    return stats;
  }
}

export const analyticsService = new AnalyticsService();


