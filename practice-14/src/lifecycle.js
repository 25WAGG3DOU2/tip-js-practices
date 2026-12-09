export function createShutdown({
  server,
  pool,
  logger,
  timeoutMs = 10000,
  lifecycle = { stopping: false },
} = {}) {
  let pending;
  return function shutdown(signal) {
    if (pending) {
      return pending;
    }
    lifecycle.stopping = true;
    const close = async () => {
      await new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
      await pool.end();
      logger.info('shutdown_complete', { signal });
    };
    let timer;
    const deadline = new Promise((resolve, reject) => {
      timer = setTimeout(() => {
        server.closeAllConnections?.();
        reject(new Error('Shutdown timeout'));
      }, timeoutMs);
    });
    pending = Promise.race([close(), deadline])
      .catch((error) => {
        logger.error('shutdown_failed', { signal });
        throw error;
      })
      .finally(() => clearTimeout(timer));
    return pending;
  };
}
