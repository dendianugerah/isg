import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/discord_scheduler';

// Create postgres connection
export const connection = postgres(connectionString, { max: 10 });

// Create drizzle instance
export const db = drizzle(connection, { schema });
