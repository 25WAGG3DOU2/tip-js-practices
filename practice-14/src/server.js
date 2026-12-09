import { createApp } from './app.js';
import { readConfig } from './config.js';
import { createPool } from './db.js';
import { createPostgresStore } from './store.js';
import { createLogger } from './logger.js';
import { createShutdown } from './lifecycle.js';
let pool;
let logger = createLogger();
try {
  const config = readConfig();
  logger = createLogger({ level: config.logLevel });
  pool = createPool(config.connectionString);
  const store = createPostgresStore(pool);
  await store.ping();
  const lifecycle = { stopping: false };
  const server = createApp({
    store,
    logger,
    lifecycle,
    releaseVersion: config.releaseVersion,
    enableDebugReset: config.enableDebugReset,
  }).listen(config.port, config.host);
  server.on('listening', () =>
    logger.info('server_started', {
      host: config.host,
      port: config.port,
      version: config.releaseVersion,
    }),
  );
  server.on('error', async () => {
    logger.error('server_error');
    await pool.end();
    process.exitCode = 1;
  });
  const shutdown = createShutdown({ server, pool, logger, lifecycle });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      shutdown(signal).then(
        () => {
          process.exitCode = 0;
        },
        () => {
          process.exitCode = 1;
        },
      );
    });
  }
} catch {
  logger.error('startup_failed');
  if (pool) {
    await pool.end().catch(() => {});
  }
  process.exitCode = 1;
}
