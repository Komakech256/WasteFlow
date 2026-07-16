import logger from '../utils/logger';

export class SeedService {
  static async seedDefaultUsers(): Promise<void> {
    logger.info('🌱 Seed service is enabled, but no demo users are created by default.');
    logger.info('✅ Remove demo accounts and use registration to create real users.');
  }

  static async clearDefaultUsers(): Promise<void> {
    logger.info('✅ No default demo users exist in MySQL mode.');
  }

  static async getSeededUsers(): Promise<any[]> {
    return [];
  }
}
