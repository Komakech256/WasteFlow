import { query } from '../config/database';

export interface Notification {
  id?: number;
  user_id: number;
  bin_id: number;
  title: string;
  message?: string;
  notification_type: 'nearly_full' | 'full' | 'not_emptied';
  read_status: boolean;
  created_at?: string;
}

export class NotificationModel {
  static async create(notification: Notification): Promise<number> {
    const [result]: any = await query(
      'INSERT INTO notifications (user_id, bin_id, title, message, notification_type, read_status) VALUES (?, ?, ?, ?, ?, ?)',
      [notification.user_id, notification.bin_id, notification.title, notification.message || '', notification.notification_type, false]
    );
    return result.insertId;
  }

  static async findById(id: number): Promise<Notification | null> {
    const rows: any = await query('SELECT * FROM notifications WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  }

  static async findByUserId(userId: number, limit: number = 10, offset: number = 0): Promise<Notification[]> {
    const rows: any = await query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [userId, limit, offset]
    );
    return rows;
  }

  static async markAsRead(id: number): Promise<boolean> {
    const result: any = await query('UPDATE notifications SET read_status = TRUE WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async markAllAsRead(userId: number): Promise<boolean> {
    const result: any = await query('UPDATE notifications SET read_status = TRUE WHERE user_id = ? AND read_status = FALSE', [userId]);
    return result.affectedRows > 0;
  }

  static async delete(id: number): Promise<boolean> {
    const result: any = await query('DELETE FROM notifications WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async getUnreadCount(userId: number): Promise<number> {
    const rows: any = await query('SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND read_status = FALSE', [userId]);
    return rows[0]?.count ?? 0;
  }

  static async notifyWasteManagers(binId: number, title: string, message: string, type: 'nearly_full' | 'full' | 'not_emptied'): Promise<void> {
    const targets: any = await query(
      "SELECT id FROM users WHERE role IN ('waste_manager', 'hospital_admin') AND status = 'active'"
    );

    for (const target of targets) {
      await query(
        'INSERT INTO notifications (user_id, bin_id, title, message, notification_type, read_status) VALUES (?, ?, ?, ?, ?, ?)',
        [target.id, binId, title, message, type, false]
      );
    }
  }
}
