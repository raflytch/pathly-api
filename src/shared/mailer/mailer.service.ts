import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('mail.host'),
      port: this.configService.get<number>('mail.port'),
      secure: false,
      auth: {
        user: this.configService.get<string>('mail.user'),
        pass: this.configService.get<string>('mail.password'),
      },
    });
  }

  async sendOtp(toEmail: string, otpCode: string): Promise<void> {
    const from = this.configService.get<string>('mail.from');
    await this.transporter.sendMail({
      from,
      to: toEmail,
      subject: 'Pathly HR Registration — OTP Code',
      text: [
        'Hello,',
        '',
        `Your OTP code for HR account registration on Pathly is: ${otpCode}`,
        '',
        'This code is valid for 10 minutes.',
        'Do not share this code with anyone.',
        '',
        'Best regards,',
        'Pathly Team',
      ].join('\n'),
    });
  }
}
