import { PublicUser } from './user.types';

export interface AuthResult {
  accessToken: string;
  user: PublicUser;
}
