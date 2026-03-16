import * as schema from './schema';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

let _pool: Pool | null = null;
let _db: ReturnType<typeof drizzle> | null = null;

function getPool() {
	if (_pool) return _pool;

	const connectionString = process.env.DATABASE_URL;
	if (!connectionString) {
		throw new Error('DATABASE_URL is not set');
	}

	_pool = new Pool({ connectionString });
	return _pool;
}

export function getDb() {
	if (_db) return _db;
	_db = drizzle(getPool(), { schema });
	return _db;
}

// Backwards-compatible export used across API routes.
// Note: this avoids creating a Pool at module evaluation time (e.g., during `next build`).
export const db: ReturnType<typeof drizzle> = new Proxy({} as ReturnType<typeof drizzle>, {
	get(_target, prop, receiver) {
		return Reflect.get(getDb() as any, prop, receiver);
	},
});
