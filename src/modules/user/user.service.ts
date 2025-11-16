import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get total student count
   */
  async getStudentCount() {
    return await this.prisma.user.count({
      where: {
        role: 'student',
      },
    });
  }

  /**
   * Get user by ID
   */
  async getUserById(id: number) {
    return await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
  }

  /**
   * Register a new user
   */
  async register(data: {
    email: string;
    username: string;
    name: string;
    password: string;
    geographicalLocation?: string;
  }) {
    // Check if email already exists
    const existingUserByEmail = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUserByEmail) {
      throw new ConflictException('Email already exists');
    }

    // Check if username already exists
    const existingUserByUsername = await this.prisma.user.findUnique({
      where: { username: data.username },
    });
    if (existingUserByUsername) {
      throw new ConflictException('Username already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        name: data.name,
        password: hashedPassword,
        geographicalLocation: data.geographicalLocation || null,
        role: 'student',
      },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        geographicalLocation: true,
        role: true,
        createdAt: true,
      },
    });

    return user;
  }

  /**
   * Login user
   */
  async login(email: string, password: string) {
    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Return user without password
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string) {
    return await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
  }
}












