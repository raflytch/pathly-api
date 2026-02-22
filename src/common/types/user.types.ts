import { UserRole } from '../enums/user-role.enum';

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  google_id: string | null;
  password_hash: string | null;
  is_verified: boolean;
  university: string | null;
  city: string | null;
  current_position: string | null;
  dream_position: string | null;
  skills: string[] | null;
  company_name: string | null;
  created_at: Date;
  updated_at: Date;
}

export type PublicUser = Omit<User, 'password_hash' | 'google_id'>;

export interface CreateUserParams {
  email: string;
  fullName: string;
  role: UserRole;
  googleId?: string;
  avatarUrl?: string;
  passwordHash?: string;
  isVerified?: boolean;
}

export interface UpdateUserParams {
  fullName?: string;
  university?: string;
  city?: string;
  currentPosition?: string;
  dreamPosition?: string;
  skills?: string[];
  companyName?: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface PaginatedUsers {
  data: PublicUser[];
  total: number;
  page: number;
  limit: number;
}
