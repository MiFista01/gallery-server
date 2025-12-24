import { Body, Controller, Get, Post, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { Response } from 'express';
import { AuthGuard } from 'src/guards/auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) { }
  @UseGuards(AuthGuard)
  @Get('check')
  async checkUser() {
    return true;
  }
  @Post('login')
  async signIn(@Body() signInDto: AuthDto, @Res({ passthrough: true }) res: Response) {
    const token = await this.authService.signIn(signInDto.name, signInDto.password)
    if (token) {
      res.cookie('token', token, { httpOnly: true })
    }
  }

  @Post('logout')
  async logout(@Res() res: Response) {
    res.cookie('token', '', { expires: new Date(0), httpOnly: true });
    res.status(200).send({ message: 'Logout successful.' });
  }
}
