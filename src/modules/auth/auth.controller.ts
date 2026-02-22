import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { GoogleOAuthGuard } from '../../common/guards/google-oauth.guard';
import { AuthService } from './auth.service';
import { RegisterHrDto } from './dto/register-hr.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { LoginHrDto } from './dto/login-hr.dto';
import { GoogleProfile } from './strategies/google.strategy';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('google')
  @UseGuards(GoogleOAuthGuard)
  initiateGoogleLogin(): void {}

  @Get('google/callback')
  @UseGuards(GoogleOAuthGuard)
  async googleCallback(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const profile = req.user as GoogleProfile;
    const result = await this.authService.handleGoogleLogin(profile);
    res.json(result);
  }

  @Post('hr/register')
  @HttpCode(HttpStatus.OK)
  async registerHr(@Body() dto: RegisterHrDto) {
    return this.authService.registerHr(dto.email);
  }

  @Post('hr/verify-otp')
  async verifyHrOtp(@Body() dto: VerifyOtpDto) {
    const passwordHash = await this.authService.hashPassword(dto.password);
    return this.authService.verifyHrOtp(
      dto.email,
      dto.otpCode,
      dto.fullName,
      passwordHash,
    );
  }

  @Post('hr/login')
  @HttpCode(HttpStatus.OK)
  async loginHr(@Body() dto: LoginHrDto) {
    return this.authService.loginHr(dto.email, dto.password);
  }
}
