import { DataSource } from 'typeorm';
import { env } from './env';
import { User } from '../entities/User';
import { Attendance } from '../entities/Attendance';
import { AttendanceSetting } from '../entities/AttendanceSetting';
import { logger } from '../utils/logger';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: env.db.host,
  port: env.db.port,
  username: env.db.username,
  password: env.db.password,
  database: env.db.name,
  synchronize: env.isDev(), // Auto-sync schema in dev only
  logging: env.isDev() ? ['query', 'error'] : ['error'],
  entities: [User, Attendance, AttendanceSetting],
  migrations: ['dist/migrations/*.js'],
  subscribers: [],
  extra: {
    max: 20, // connection pool size
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
  },
});

export async function connectDatabase(): Promise<void> {
  try {
    await AppDataSource.initialize();
    logger.info('✅ Database connected successfully');
  } catch (error) {
    logger.error('❌ Database connection failed', { error });
    throw error;
  }
}
