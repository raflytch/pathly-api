import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersRepository } from '../users/users.repository';
import { NotificationsService } from '../notifications/notifications.service';
import { OtpService } from '../otp/otp.service';
import { UserRole } from '../../common/enums/user-role.enum';
import { JwtPayload, PublicUser } from '../../common/types/user.types';
import { AuthResult } from '../../common/types/auth.types';
import { GoogleProfile } from './strategies/google.strategy';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly notificationsService: NotificationsService,
    private readonly otpService: OtpService,
    private readonly jwtService: JwtService,
  ) {}

  async handleGoogleLogin(profile: GoogleProfile): Promise<AuthResult> {
    let user = await this.usersRepository.findByGoogleId(profile.googleId);
    let isNew = false;

    if (!user) {
      const emailTaken = await this.usersRepository.emailExists(profile.email);
      if (emailTaken) {
        throw new ConflictException(
          'Email is already registered with a different method.',
        );
      }

      const created = await this.usersRepository.create({
        email: profile.email,
        fullName: profile.fullName,
        role: UserRole.USER,
        googleId: profile.googleId,
        avatarUrl: profile.avatarUrl,
        isVerified: true,
      });

      user = await this.usersRepository.findByIdWithSensitiveFields(created.id);
      isNew = true;
    }

    if (isNew && user) {
      await this.notificationsService.sendWelcomeNotification(user.id);
    }

    const accessToken = this.signToken(user!);
    const publicUser = this.toPublicUser(user!);
    return { accessToken, user: publicUser };
  }

  async registerHr(email: string): Promise<{ message: string }> {
    const emailTaken = await this.usersRepository.emailExists(email);
    if (emailTaken) {
      throw new ConflictException('Email is already registered.');
    }

    await this.otpService.sendOtp(email, 'hr_registration');

    return {
      message:
        'OTP code has been sent to your email. Please verify to complete registration.',
    };
  }

  async verifyHrOtp(
    email: string,
    otpCode: string,
    fullName: string,
    passwordHash: string,
  ): Promise<AuthResult> {
    await this.otpService.verifyOtp(email, otpCode, 'hr_registration');

    const emailTaken = await this.usersRepository.emailExists(email);
    if (emailTaken) {
      throw new ConflictException('Email is already registered.');
    }

    const created = await this.usersRepository.create({
      email,
      fullName,
      role: UserRole.HR,
      passwordHash,
      isVerified: true,
    });

    await this.notificationsService.sendWelcomeNotification(created.id);

    const user = await this.usersRepository.findByIdWithSensitiveFields(
      created.id,
    );
    const accessToken = this.signToken(user!);
    return { accessToken, user: this.toPublicUser(user!) };
  }

  async loginHr(email: string, password: string): Promise<AuthResult> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user || user.role === UserRole.USER) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (!user.password_hash) {
      throw new UnauthorizedException('This account has no password set.');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const accessToken = this.signToken(user);
    return { accessToken, user: this.toPublicUser(user) };
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  private signToken(user: {
    id: string;
    email: string;
    role: UserRole;
  }): string {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return this.jwtService.sign(payload);
  }

  private toPublicUser(user: {
    id: string;
    email: string;
    full_name: string;
    avatar_url: string | null;
    role: UserRole;
    is_verified: boolean;
    university: string | null;
    city: string | null;
    current_position: string | null;
    dream_position: string | null;
    skills: string[] | null;
    company_name: string | null;
    created_at: Date;
    updated_at: Date;
  }): PublicUser {
    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      avatar_url: user.avatar_url,
      role: user.role,
      is_verified: user.is_verified,
      university: user.university,
      city: user.city,
      current_position: user.current_position,
      dream_position: user.dream_position,
      skills: user.skills,
      company_name: user.company_name,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };
  }
}
