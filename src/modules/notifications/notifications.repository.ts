import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/database/database.service';
import {
  CreateNotificationParams,
  Notification,
} from '../../common/types/notification.types';

@Injectable()
export class NotificationsRepository {
  constructor(private readonly db: DatabaseService) {}

  async create(params: CreateNotificationParams): Promise<Notification> {
    const sql = `
      INSERT INTO notifications (user_id, type, title, body)
      VALUES ($1, $2, $3, $4)
      RETURNING id, user_id, type, title, body, is_read, created_at
    `;
    const result = await this.db.queryOne<Notification>(sql, [
      params.userId,
      params.type,
      params.title,
      params.body ?? null,
    ]);
    return result!;
  }

  async findByUserId(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<Notification[]> {
    const sql = `
      SELECT id, user_id, type, title, body, is_read, created_at
      FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    return this.db.query<Notification>(sql, [userId, limit, offset]);
  }

  async countByUserId(userId: string): Promise<number> {
    const sql = `SELECT COUNT(*) AS total FROM notifications WHERE user_id = $1`;
    const result = await this.db.queryOne<{ total: string }>(sql, [userId]);
    return parseInt(result?.total ?? '0', 10);
  }
}
