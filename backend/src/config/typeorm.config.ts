import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import * as fs from 'fs';

// Load .env.local if it exists, otherwise .env
if (fs.existsSync('.env.local')) {
  dotenv.config({ path: '.env.local' });
} else {
  dotenv.config();
}

const databaseType = process.env.DATABASE_TYPE || 'postgres';

export const typeOrmConfig: TypeOrmModuleOptions =
  databaseType === 'sqlite'
    ? {
        type: 'sqlite',
        database: process.env.DATABASE_PATH || ':memory:',
        entities: [__dirname + '/../**/*.entity.{js,ts}'],
        migrations: [__dirname + '/../migrations/*.{js,ts}'],
        synchronize: true,
        logging: process.env.NODE_ENV === 'development',
      }
    : {
        type: 'postgres',
        host: process.env.DATABASE_HOST || 'localhost',
        port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
        username: process.env.DATABASE_USER || 'sakura_user',
        password: process.env.DATABASE_PASSWORD || 'sakura_password',
        database: process.env.DATABASE_NAME || 'sakura_planning',
        entities: [__dirname + '/../**/*.entity.{js,ts}'],
        migrations: [__dirname + '/../migrations/*.{js,ts}'],
        synchronize: process.env.NODE_ENV === 'development',
        logging: process.env.NODE_ENV === 'development',
      };
