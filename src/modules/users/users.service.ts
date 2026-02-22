import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import {
  PaginatedUsers,
  PublicUser,
  UpdateUserParams,
} from '../../common/types/user.types';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findMe(id: string): Promise<PublicUser> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  async updateMe(id: string, params: UpdateUserParams): Promise<PublicUser> {
    const user = await this.usersRepository.update(id, params);
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  async findAllPaginated(page: number, limit: number): Promise<PaginatedUsers> {
    const offset = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.usersRepository.findAllPaginated(limit, offset),
      this.usersRepository.countAll(),
    ]);
    return { data, total, page, limit };
  }
}
