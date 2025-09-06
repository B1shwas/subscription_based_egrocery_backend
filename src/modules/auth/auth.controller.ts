import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginUserDto } from './dtos/login-user.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { ApiLogin, ApiGetCurrentUser } from './swagger/auth.swagger';
import { GetUser } from 'src/common/decorators/user.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiLogin()
  @Public()
  @Post('login')
  async login(@Body() data: LoginUserDto) {
    return this.authService.login(data);
  }

  @ApiBearerAuth()
  @ApiGetCurrentUser()
  @Get('me')
  async getCurrentUser(@GetUser('id') userId: string) {
    console.log('userId');
    return this.authService.getCurrentUser(userId);
  }
}
