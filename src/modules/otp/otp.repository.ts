import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/database/database.service';
import { OtpVerification } from '../../common/types/otp.types';

@Injectable()
export class OtpRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(
    email: string,
    otpCode: string,
    purpose: string,
    expiresAt: Date,
  ): Promise<OtpVerification> {
    const sql = `
      INSERT INTO otp_verifications (email, otp_code, purpose, expires_at)
      VALUES ($1, $2, $3, $4)
      RETURNING id, email, otp_code, purpose, is_used, expires_at, created_at
    `;
    const result = await this.db.queryOne<OtpVerification>(sql, [
      email,
      otpCode,
      purpose,
      expiresAt,
    ]);
    return result!;
  }

  async findValid(
    email: string,
    otpCode: string,
    purpose: string,
  ): Promise<OtpVerification | null> {
    const sql = `
      SELECT id, email, otp_code, purpose, is_used, expires_at, created_at
      FROM otp_verifications
      WHERE email = $1
        AND otp_code = $2
        AND purpose = $3
        AND is_used = false
        AND expires_at > NOW()
      ORDER BY created_at DESC
      LIMIT 1
    `;
    return this.db.queryOne<OtpVerification>(sql, [email, otpCode, purpose]);
  }

  async markAsUsed(id: string): Promise<void> {
    await this.db.query(
      `UPDATE otp_verifications SET is_used = true WHERE id = $1`,
      [id],
    );
  }

  async deleteExpiredByEmail(email: string, purpose: string): Promise<void> {
    await this.db.query(
      `DELETE FROM otp_verifications WHERE email = $1 AND purpose = $2 AND (is_used = true OR expires_at <= NOW())`,
      [email, purpose],
    );
  }
}
