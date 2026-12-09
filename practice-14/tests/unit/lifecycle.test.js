import assert from 'node:assert/strict';
import test from 'node:test';
import { createShutdown } from '../../src/lifecycle.js';
const quiet = { info() {}, error() {} };
test('shutdown прекращает приём запросов, закрывает pool и пишет итоговый лог', async () => {
  const calls = [];
  const lifecycle = { stopping: false };
  const shutdown = createShutdown({
    server: {
      close(cb) {
        calls.push('close');
        assert.equal(lifecycle.stopping, true);
        cb();
      },
    },
    pool: {
      async end() {
        calls.push('pool');
      },
    },
    logger: {
      info(event) {
        calls.push(event);
      },
      error() {},
    },
    lifecycle,
  });
  await shutdown('SIGTERM');
  assert.deepEqual(calls, ['close', 'pool', 'shutdown_complete']);
});
test('повторный shutdown возвращает тот же promise и не закрывает ресурсы дважды', async () => {
  let count = 0;
  const shutdown = createShutdown({
    server: {
      close(cb) {
        count++;
        queueMicrotask(cb);
      },
    },
    pool: {
      async end() {
        count++;
      },
    },
    logger: quiet,
  });
  const first = shutdown('SIGINT');
  assert.equal(shutdown('SIGTERM'), first);
  await first;
  assert.equal(count, 2);
});
test('shutdown завершается ошибкой после ограниченного таймаута', async () => {
  let forced = false;
  const shutdown = createShutdown({
    server: {
      close() {},
      closeAllConnections() {
        forced = true;
      },
    },
    pool: { async end() {} },
    logger: quiet,
    timeoutMs: 15,
  });
  await assert.rejects(shutdown('SIGTERM'), /timeout/);
  assert.equal(forced, true);
});
