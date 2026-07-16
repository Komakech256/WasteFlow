import { query } from '../config/database';

export interface CollectionRecord {
  id?: number;
  bin_id: number;
  collected_by: number;
  collection_date?: string;
  remarks?: string;
  created_at?: string;
}

export class CollectionRecordModel {
  static async create(record: CollectionRecord): Promise<number> {
    const [result]: any = await query(
      'INSERT INTO collection_records (bin_id, collected_by, collection_date, remarks) VALUES (?, ?, ?, ?)',
      [record.bin_id, record.collected_by, record.collection_date ? new Date(record.collection_date) : new Date(), record.remarks || '']
    );
    return result.insertId;
  }

  static async findById(id: number): Promise<CollectionRecord | null> {
    const rows: any = await query('SELECT * FROM collection_records WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  }

  static async findByBinId(binId: number, limit: number = 50): Promise<CollectionRecord[]> {
    const rows: any = await query(
      'SELECT * FROM collection_records WHERE bin_id = ? ORDER BY collection_date DESC LIMIT ?',
      [binId, limit]
    );
    return rows;
  }

  static async getReports(startDate?: string | Date, endDate?: string | Date, hospitalId?: number): Promise<any[]> {
    const params: any[] = [];
    const where: string[] = [];

    if (startDate) {
      where.push('cr.collection_date >= ?');
      params.push(new Date(startDate));
    }
    if (endDate) {
      where.push('cr.collection_date <= ?');
      params.push(new Date(endDate));
    }
    if (hospitalId !== undefined) {
      where.push('b.hospital_id = ?');
      params.push(hospitalId);
    }

    const sql = `SELECT cr.*, b.bin_code, b.location, u.fullname
      FROM collection_records cr
      LEFT JOIN bins b ON cr.bin_id = b.id
      LEFT JOIN users u ON cr.collected_by = u.id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY cr.collection_date DESC`;

    const rows: any = await query(sql, params);
    return rows;
  }
}
