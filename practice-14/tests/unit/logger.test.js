import assert from 'node:assert/strict';
import test from 'node:test';
import { EventEmitter } from 'node:events';
import { createLogger, requestLogger } from '../../src/logger.js';
test('logger пишет одну JSON-запись с обязательными полями', () => {
  const lines = [];
  const logger = createLogger({
    output: (s) => lines.push(s),
    clock: () => new Date('2026-12-09T00:00:00Z'),
  });
  logger.info('started', { port: 5505 });
  assert.equal(lines.length, 1);
  assert.equal(lines[0].split('\n').length, 2);
  assert.deepEqual(JSON.parse(lines[0]), {
    timestamp: '2026-12-09T00:00:00.000Z',
    level: 'info',
    event: 'started',
    port: 5505,
  });
});
test('logger отбрасывает события ниже настроенного уровня', () => {
  const lines = [];
  const logger = createLogger({ level: 'warn', output: (s) => lines.push(s) });
  logger.debug('debug');
  logger.info('info');
  logger.warn('warn');
  logger.error('error');
  assert.deepEqual(
    lines.map((s) => JSON.parse(s).level),
    ['warn', 'error'],
  );
});
test('logger скрывает password, authorization, cookie и connectionString', () => {
  const lines = [];
  createLogger({ output: (s) => lines.push(s) }).info('secret', {
    Password: 'secret1',
    nested: { AUTHORIZATION: 'secret2', Cookie: 'secret3', connectionString: 'secret4' },
    array: [{ password: 'secret5' }],
  });
  assert.doesNotMatch(lines[0], /secret[1-5]/);
  assert.equal(JSON.parse(lines[0]).nested.Cookie, '[REDACTED]');
});
test('requestLogger возвращает X-Request-Id и фиксирует метод, путь, статус и durationMs', () => {
  const events = [];
  const response = new EventEmitter();
  response.statusCode = 201;
  response.setHeader = (k, v) => {
    response[k] = v;
  };
  let time = 10,
    called = false;
  const req = { method: 'POST', originalUrl: '/api/tasks?q=secret' };
  requestLogger({
    logger: { info: (event, fields) => events.push({ event, ...fields }) },
    createRequestId: () => 'test-id',
    clock: () => time,
  })(req, response, () => {
    called = true;
  });
  assert.equal(called, true);
  assert.equal(response['X-Request-Id'], 'test-id');
  assert.equal(events.length, 0);
  time = 15;
  response.emit('finish');
  assert.deepEqual(events, [
    {
      event: 'http_request',
      requestId: 'test-id',
      method: 'POST',
      path: '/api/tasks',
      status: 201,
      durationMs: 5,
    },
  ]);
});
