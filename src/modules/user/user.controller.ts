import { Controller, Get, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { UserService } from './user.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('count')
  async getStudentCount() {
    const count = await this.userService.getStudentCount();
    return { count };
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() data: RegisterDto) {
    const user = await this.userService.register(data);
    return { success: true, user };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() data: LoginDto) {
    const user = await this.userService.login(data.email, data.password);
    return { success: true, user };
  }
}












