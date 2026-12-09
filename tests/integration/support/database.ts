import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import { loadIntegrationEnvironment } from '../../../scripts/db/local.js';
import { createStore } from '../../../src/server/db/connection.js';
import { migrate } from '../../../src/server/db/migrate.js';
import { integrationDatabaseUrl } from './database-url.js';

export async function createTestDatabase() {
  if (!process.env.TEST_DATABASE_URL) loadIntegrationEnvironment(['TEST_DATABASE_URL']);
  const url = integrationDatabaseUrl(process.env.TEST_DATABASE_URL);
  const schemaName = `test_${randomUUID().replaceAll('-', '')}`;
  if (!/^test_[a-f0-9]{32}$/.test(schemaName)) throw new Error('INVALID_TEST_SCHEMA');
  const admin = new Pool({ connectionString: url, connectionTimeoutMillis: 5000 });
  const ownershipToken = randomUUID();
  const first = createStore(url, schemaName, 15), second = createStore(url, schemaName, 15);
  let schemaRequested = false;
  async function cleanup() {
    await first.close(); await second.close();
    try {
      if (!schemaRequested) return;
      const owned = await admin.query<{ description: string }>('SELECT obj_description(oid) AS description FROM pg_namespace WHERE nspname = $1', [schemaName]);
      if (!owned.rowCount) return;
      if (owned.rows[0]?.description !== `aegispay-test-owned:${ownershipToken}` || !/^test_[a-f0-9]{32}$/.test(schemaName)) throw new Error('TEST_SCHEMA_NOT_OWNED');
      // Only this invocation's proven test-owned schema may be removed.
      await admin.query(`DROP SCHEMA "${schemaName}" CASCADE`);
    } finally { await admin.end(); }
  }
  try {
    const identity = await admin.query<{ name: string; version: string }>(
      "SELECT current_database() AS name, current_setting('server_version') AS version");
    if (identity.rows[0]?.name !== 'aegispay_integration') throw new Error('LOCAL_TEST_DATABASE_REQUIRED');
    if (!identity.rows[0].version.startsWith('17.')) throw new Error('POSTGRES_17_REQUIRED');
    schemaRequested = true;
    // A single simple-query message commits creation and its ownership marker together.
    await admin.query(`CREATE SCHEMA "${schemaName}"; COMMENT ON SCHEMA "${schemaName}" IS 'aegispay-test-owned:${ownershipToken}'`);
    // The controlled migration runner itself must tolerate concurrent invocations.
    await Promise.all([migrate(first), migrate(second)]);
    return { first, second, cleanup, schemaName };
  } catch (error) { await cleanup(); throw error; }
}
