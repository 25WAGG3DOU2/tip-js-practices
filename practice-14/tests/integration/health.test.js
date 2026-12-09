import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { createShutdown } from '../../src/lifecycle.js';
import { startServer, request } from '../support/http.js';
async function withApp(options, run) {
  const api = await startServer(createApp(options));
  try {
    await run(api.origin);
  } finally {
    await api.close();
  }
}
test('GET /health/live отвечает 200 без обращения к PostgreSQL', async () => {
  const store = new Proxy(
    {},
    {
      get() {
        throw new Error('Не обращаться к БД');
      },
    },
  );
  await withApp({ store }, async (origin) => {
    const r = await request(origin, '/health/live');
    assert.equal(r.response.status, 200);
    assert.deepEqual(r.body, { status: 'ok' });
  });
});
test('GET /health/ready отвечает 200 и сообщает версию при доступной базе', async () => {
  await withApp(
    {
      store: {
        async ping() {
          return true;
        },
      },
      releaseVersion: '1.0.0',
    },
    async (origin) => {
      const r = await request(origin, '/health/ready');
      assert.equal(r.response.status, 200);
      assert.deepEqual(r.body, { status: 'ready', version: '1.0.0' });
    },
  );
});
test('GET /health/ready отвечает 503 без внутренних деталей при отказе базы', async () => {
  for (const ping of [
    async () => false,
    async () => {
      throw new Error('password=secret SQLSTATE 08006');
    },
  ]) {
    await withApp({ store: { ping }, releaseVersion: '1.0.0' }, async (origin) => {
      const r = await request(origin, '/health/ready');
      assert.equal(r.response.status, 503);
      assert.deepEqual(r.body, { status: 'not_ready', version: '1.0.0' });
    });
  }
});
test('Вариант 4: readiness получает 503 с начала shutdown до закрытия HTTP', async () => {
  const lifecycle = { stopping: false };
  let pings = 0;
  let finish;
  await withApp(
    {
      store: {
        async ping() {
          pings++;
          return true;
        },
      },
      lifecycle,
    },
    async (origin) => {
      assert.equal((await request(origin, '/health/ready')).response.status, 200);
      const shutdown = createShutdown({
        server: {
          close(cb) {
            finish = cb;
          },
        },
        pool: { async end() {} },
        logger: { info() {}, error() {} },
        lifecycle,
      });
      const done = shutdown('SIGTERM');
      assert.equal((await request(origin, '/health/ready')).response.status, 503);
      assert.equal(pings, 1);
      assert.equal((await request(origin, '/health/live')).response.status, 200);
      finish();
      await done;
    },
  );
});
