import prisma from '../config/database';

export class UserService {
  /**
   * Get total student count
   */
  async getStudentCount() {
    return await prisma.user.count({
      where: {
        role: 'student',
      },
    });
  }

  /**
   * Get user by ID
   */
  // async getUserById(id: number) {
  //   return await prisma.user.findUnique({
  //     where: { id },
  //     select: {
  //       id: true,
  //       email: true,
  //       name: true,
  //       role: true,
  //       createdAt: true,
  //     },
  //   });
  // }
  async getUserById(id: number) {
    return await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
        geographicalLocation: true,
        createdAt: true,
      },
    });
  }
  async getUserByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
        geographicalLocation: true,
        createdAt: true,
      },
    });
  }
}

export const userService = new UserService();


