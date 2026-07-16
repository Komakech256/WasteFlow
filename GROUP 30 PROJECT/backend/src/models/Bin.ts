import { query } from '../config/database';

export interface Bin {
  id?: number;
  bin_code: string;
  location: string;
  hospital_id: number;
  capacity_percentage: number;
  status: 'available' | 'nearly_full' | 'full';
  latitude?: number | null;
  longitude?: number | null;
  last_update?: string;
  created_at?: string;
}

export class BinModel {
  static async create(bin: Bin): Promise<number> {
    const [result]: any = await query(
      'INSERT INTO bins (bin_code, location, hospital_id, capacity_percentage, status, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [bin.bin_code, bin.location, bin.hospital_id, bin.capacity_percentage ?? 0, bin.status || 'available', bin.latitude ?? null, bin.longitude ?? null]
    );
    return result.insertId;
  }

  static async findByCode(bin_code: string): Promise<Bin | null> {
    const rows: any = await query('SELECT * FROM bins WHERE bin_code = ? LIMIT 1', [bin_code]);
    return rows[0] || null;
  }

  static async findById(id: number): Promise<Bin | null> {
    const rows: any = await query('SELECT * FROM bins WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  }

  static async findAll(hospitalId?: number, status?: string): Promise<Bin[]> {
    const where: string[] = [];
    const params: any[] = [];

    if (hospitalId !== undefined) {
      where.push('hospital_id = ?');
      params.push(hospitalId);
    }
    if (status) {
      where.push('status = ?');
      params.push(status);
    }

    const sql = `SELECT * FROM bins${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC`;
    const rows: any = await query(sql, params);
    return rows;
  }

  static async update(id: number, updates: Partial<Bin>): Promise<boolean> {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.bin_code) {
      fields.push('bin_code = ?');
      values.push(updates.bin_code);
    }
    if (updates.location) {
      fields.push('location = ?');
      values.push(updates.location);
    }
    if (updates.hospital_id !== undefined) {
      fields.push('hospital_id = ?');
      values.push(updates.hospital_id);
    }
    if (updates.capacity_percentage !== undefined) {
      fields.push('capacity_percentage = ?');
      values.push(updates.capacity_percentage);
    }
    if (updates.status) {
      fields.push('status = ?');
      values.push(updates.status);
    }
    if (updates.latitude !== undefined) {
      fields.push('latitude = ?');
      values.push(updates.latitude);
    }
    if (updates.longitude !== undefined) {
      fields.push('longitude = ?');
      values.push(updates.longitude);
    }
    if (fields.length === 0) {
      return false;
    }

    values.push(id);
    const result: any = await query(`UPDATE bins SET ${fields.join(', ')} WHERE id = ?`, values);
    return result.affectedRows > 0;
  }

  static async delete(id: number): Promise<boolean> {
    const result: any = await query('DELETE FROM bins WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  static async getHistory(binId: number, days: number = 7): Promise<any[]> {
    const rows: any = await query(
      'SELECT * FROM bin_history WHERE bin_id = ? AND recorded_at >= DATE_SUB(NOW(), INTERVAL ? DAY) ORDER BY recorded_at DESC',
      [binId, days]
    );
    return rows;
  }

  static async recordHistory(binId: number, capacityPercentage: number, status: string): Promise<void> {
    await query(
      'INSERT INTO bin_history (bin_id, capacity_percentage, status) VALUES (?, ?, ?)',
      [binId, capacityPercentage, status]
    );
  }

  static async getStats(hospitalId?: number): Promise<any> {
    const where: string[] = [];
    const params: any[] = [];

    if (hospitalId !== undefined) {
      where.push('hospital_id = ?');
      params.push(hospitalId);
    }

    const sql = `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available,
      SUM(CASE WHEN status = 'nearly_full' THEN 1 ELSE 0 END) AS nearly_full,
      SUM(CASE WHEN status = 'full' THEN 1 ELSE 0 END) AS full
      FROM bins${where.length ? ` WHERE ${where.join(' AND ')}` : ''}`;

    const rows: any = await query(sql, params);
    return rows[0] || { total: 0, available: 0, nearly_full: 0, full: 0 };
  }
}
