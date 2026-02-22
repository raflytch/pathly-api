import { Injectable } from '@nestjs/common';
import { NotificationsRepository } from './notifications.repository';
import {
  CreateNotificationParams,
  Notification,
  PaginatedNotifications,
} from '../../common/types/notification.types';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notificationsRepository: NotificationsRepository,
  ) {}

  async sendWelcomeNotification(userId: string): Promise<void> {
    await this.notificationsRepository.create({
      userId,
      type: 'welcome',
      title: 'Welcome to Pathly! 🎉',
      body: 'Your account has been created successfully. Start exploring Pathly and discover your career path!',
    });
  }

  async create(params: CreateNotificationParams): Promise<Notification> {
    return this.notificationsRepository.create(params);
  }

  async findByUserId(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedNotifications> {
    const offset = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.notificationsRepository.findByUserId(userId, limit, offset),
      this.notificationsRepository.countByUserId(userId),
    ]);
    return { data, total, page, limit };
  }
}
