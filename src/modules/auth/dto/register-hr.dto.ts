import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterHrDto {
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string;

  @IsString()
  @MinLength(3)
  @MaxLength(255)
  fullName: string;
}
