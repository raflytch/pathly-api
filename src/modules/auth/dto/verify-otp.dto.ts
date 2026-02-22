import {
  IsEmail,
  IsString,
  Length,
  MaxLength,
  MinLength,
} from 'class-validator';

export class VerifyOtpDto {
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @Length(6, 6)
  otpCode: string;

  @IsString()
  @MinLength(3)
  @MaxLength(255)
  fullName: string;

  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string;
}
