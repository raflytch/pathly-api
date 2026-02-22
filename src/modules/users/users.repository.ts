import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/database/database.service';
import {
  CreateUserParams,
  PublicUser,
  UpdateUserParams,
  User,
} from '../../common/types/user.types';

@Injectable()
export class UsersRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(params: CreateUserParams): Promise<PublicUser> {
    const sql = `
      INSERT INTO users (email, full_name, role, google_id, avatar_url, password_hash, is_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING
        id, email, full_name, avatar_url, role,
        is_verified, university, city, current_position,
        dream_position, skills, company_name, created_at, updated_at
    `;
    const result = await this.db.queryOne<PublicUser>(sql, [
      params.email,
      params.fullName,
      params.role,
      params.googleId ?? null,
      params.avatarUrl ?? null,
      params.passwordHash ?? null,
      params.isVerified ?? false,
    ]);
    return result!;
  }

  async findById(id: string): Promise<PublicUser | null> {
    const sql = `
      SELECT
        id, email, full_name, avatar_url, role,
        is_verified, university, city, current_position,
        dream_position, skills, company_name, created_at, updated_at
      FROM users
      WHERE id = $1
    `;
    return this.db.queryOne<PublicUser>(sql, [id]);
  }

  async findByIdWithSensitiveFields(id: string): Promise<User | null> {
    const sql = `
      SELECT
        id, email, full_name, avatar_url, role, google_id,
        password_hash, is_verified, university, city, current_position,
        dream_position, skills, company_name, created_at, updated_at
      FROM users
      WHERE id = $1
    `;
    return this.db.queryOne<User>(sql, [id]);
  }

  async findByEmail(email: string): Promise<User | null> {
    const sql = `
      SELECT
        id, email, full_name, avatar_url, role, google_id,
        password_hash, is_verified, university, city, current_position,
        dream_position, skills, company_name, created_at, updated_at
      FROM users
      WHERE email = $1
    `;
    return this.db.queryOne<User>(sql, [email]);
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    const sql = `
      SELECT
        id, email, full_name, avatar_url, role, google_id,
        password_hash, is_verified, university, city, current_position,
        dream_position, skills, company_name, created_at, updated_at
      FROM users
      WHERE google_id = $1
    `;
    return this.db.queryOne<User>(sql, [googleId]);
  }

  async emailExists(email: string): Promise<boolean> {
    const result = await this.db.queryOne<{ exists: boolean }>(
      `SELECT EXISTS(SELECT 1 FROM users WHERE email = $1) AS exists`,
      [email],
    );
    return result?.exists ?? false;
  }

  async update(
    id: string,
    params: UpdateUserParams,
  ): Promise<PublicUser | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (params.fullName !== undefined) {
      fields.push(`full_name = $${paramIndex++}`);
      values.push(params.fullName);
    }
    if (params.university !== undefined) {
      fields.push(`university = $${paramIndex++}`);
      values.push(params.university);
    }
    if (params.city !== undefined) {
      fields.push(`city = $${paramIndex++}`);
      values.push(params.city);
    }
    if (params.currentPosition !== undefined) {
      fields.push(`current_position = $${paramIndex++}`);
      values.push(params.currentPosition);
    }
    if (params.dreamPosition !== undefined) {
      fields.push(`dream_position = $${paramIndex++}`);
      values.push(params.dreamPosition);
    }
    if (params.skills !== undefined) {
      fields.push(`skills = $${paramIndex++}`);
      values.push(params.skills);
    }
    if (params.companyName !== undefined) {
      fields.push(`company_name = $${paramIndex++}`);
      values.push(params.companyName);
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const sql = `
      UPDATE users
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING
        id, email, full_name, avatar_url, role,
        is_verified, university, city, current_position,
        dream_position, skills, company_name, created_at, updated_at
    `;
    return this.db.queryOne<PublicUser>(sql, values);
  }

  async findAllPaginated(limit: number, offset: number): Promise<PublicUser[]> {
    const sql = `
      SELECT
        id, email, full_name, avatar_url, role,
        is_verified, university, city, current_position,
        dream_position, skills, company_name, created_at, updated_at
      FROM users
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;
    return this.db.query<PublicUser>(sql, [limit, offset]);
  }

  async countAll(): Promise<number> {
    const result = await this.db.queryOne<{ total: string }>(
      `SELECT COUNT(*) AS total FROM users`,
    );
    return parseInt(result?.total ?? '0', 10);
  }
}
