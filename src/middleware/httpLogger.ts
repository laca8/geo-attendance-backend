import morgan, { StreamOptions } from 'morgan';
import { logger } from '../utils/logger';
import { env } from '../config/env';

const stream: StreamOptions = {
  write: (message) => logger.http(message.trim()),
};

// Skip logging in test environment
const skip = () => env.NODE_ENV === 'test';

export const httpLogger = morgan(
  env.isDev() ? 'dev' : 'combined',
  { stream, skip }
);
