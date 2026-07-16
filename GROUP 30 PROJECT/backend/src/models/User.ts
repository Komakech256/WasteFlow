import bcrypt from 'bcryptjs';
import { query } from '../config/database';
import { randomUUID } from 'crypto';

export interface User {
  id?: string;
  fullname: string;
  email: string;
  password?: string;
  passwordHash?: string;
  role: 'admin' | 'waste_manager' | 'hospital_admin' | 'collection_personnel';
  hospital_id?: number;
  status: 'active' | 'inactive';
  createdAt?: string;
}

const dbToAppRole = (role: string): User['role'] => {
  if (!role) {
    return 'waste_manager';
  }

  const normalized = role.toLowerCase();
  switch (normalized) {
    case 'admin':
      return 'admin';
    case 'collector':
    case 'collection_personnel':
      return 'collection_personnel';
    case 'user':
    case 'waste_manager':
      return 'waste_manager';
    case 'hospital_admin':
      return 'hospital_admin';
    default:
      return 'waste_manager';
  }
};

const appToDbRole = (role: string): string => {
  switch (role) {
    case 'admin':
      return 'Admin';
    case 'collection_personnel':
      return 'Collector';
    case 'waste_manager':
      return 'User';
    case 'hospital_admin':
      return 'Admin';
    default:
      return 'User';
  }
};

const normalizeUserRow = (row: any): User => ({
  id: row.id,
  fullname: row.name ?? row.fullname,
  email: row.email,
  passwordHash: row.passwordHash ?? row.password,
  role: dbToAppRole(row.role),
  status: row.status === 'Active' || row.status === 'active' ? 'active' : 'inactive',
  hospital_id: row.hospital_id,
  createdAt: row.createdAt ?? row.created_at,
});

export class UserModel {
  static async create(user: User): Promise<string> {
    const normalizedEmail = user.email.toLowerCase();
    const existing = await UserModel.findByEmail(normalizedEmail);
    if (existing) {
      throw new Error('User already exists');
    }

    const hashedPassword = await bcrypt.hash(user.password || '', 10);
    const id = randomUUID();
    await query(
      'INSERT INTO users (id, name, email, passwordHash, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [id, user.fullname, normalizedEmail, hashedPassword, appToDbRole(user.role), user.status === 'active' ? 'Active' : 'Inactive']
    );

    return id;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const normalizedEmail = email.toLowerCase();
    const rows: any = await query('SELECT * FROM users WHERE email = ? LIMIT 1', [normalizedEmail]);
    return rows[0] ? normalizeUserRow(rows[0]) : null;
  }

  static async findById(id: string): Promise<User | null> {
    const rows: any = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return rows[0] ? normalizeUserRow(rows[0]) : null;
  }

  static async findAll(limit: number = 10, offset: number = 0): Promise<User[]> {
    const rows: any = await query('SELECT * FROM users ORDER BY createdAt DESC LIMIT ? OFFSET ?', [limit, offset]);
    return rows.map(normalizeUserRow);
  }

  static async update(id: string, updates: Partial<User>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.fullname) {
      fields.push('name = ?');
      values.push(updates.fullname);
    }
    if (updates.email) {
      fields.push('email = ?');
      values.push(updates.email.toLowerCase());
    }
    if (updates.passwordHash) {
      const hashedPassword = await bcrypt.hash(updates.passwordHash, 10);
      fields.push('passwordHash = ?');
      values.push(hashedPassword);
    }
    if (updates.role) {
      fields.push('role = ?');
      values.push(appToDbRole(updates.role));
    }
    if (updates.status) {
      fields.push('status = ?');
      values.push(updates.status === 'active' ? 'Active' : 'Inactive');
    }

    if (fields.length === 0) {
      return false;
    }

    values.push(id);
    const result: any = await query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    return result.affectedRows > 0;
  }

  static async delete(id: string): Promise<boolean> {
    const result: any = await query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }
}