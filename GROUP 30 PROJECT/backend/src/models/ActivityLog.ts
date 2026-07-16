import { query } from '../config/database';

export interface ActivityLog {
  id?: number;
  user_id: number;
  action: string;
  description?: string;
  timestamp?: string;
}

export class ActivityLogModel {
  static async create(log: ActivityLog): Promise<number> {
    const [result]: any = await query(
      'INSERT INTO activity_logs (user_id, action, description) VALUES (?, ?, ?)',
      [log.user_id, log.action, log.description || '']
    );
    return result.insertId;
  }

  static async findByUserId(userId: number, limit: number = 50): Promise<ActivityLog[]> {
    const rows: any = await query(
      'SELECT * FROM activity_logs WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?',
      [userId, limit]
    );
    return rows;
  }

  static async getAll(limit: number = 100, offset: number = 0): Promise<ActivityLog[]> {
    const rows: any = await query(
      'SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return rows;
  }

  static async logAction(userId: number, action: string, description?: string): Promise<void> {
    await this.create({ user_id: userId, action, description });
  }
}
