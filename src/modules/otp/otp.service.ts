import { BadRequestException, Injectable } from '@nestjs/common';
import { OtpRepository } from './otp.repository';
import { MailerService } from '../../shared/mailer/mailer.service';
import { OtpPurpose } from '../../common/types/otp.types';

const OTP_EXPIRY_MINUTES = 10;

@Injectable()
export class OtpService {
  constructor(
    private readonly otpRepository: OtpRepository,
    private readonly mailerService: MailerService,
  ) {}

  async sendOtp(email: string, purpose: OtpPurpose): Promise<void> {
    await this.otpRepository.deleteExpiredByEmail(email, purpose);

    const otpCode = this.generateOtpCode();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await this.otpRepository.create(email, otpCode, purpose, expiresAt);
    await this.mailerService.sendOtp(email, otpCode);
  }

  async verifyOtp(
    email: string,
    otpCode: string,
    purpose: OtpPurpose,
  ): Promise<void> {
    const record = await this.otpRepository.findValid(email, otpCode, purpose);

    if (!record) {
      throw new BadRequestException('OTP is invalid or has expired.');
    }

    await this.otpRepository.markAsUsed(record.id);
  }

  private generateOtpCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
