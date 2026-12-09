import assert from 'node:assert/strict';
import test from 'node:test';
import { readConfig } from '../../src/config.js';
const base = { DATABASE_URL: 'postgresql://example' };
test('readConfig читает API_HOST и отклоняет пробельное значение', () => {
  assert.equal(readConfig({ ...base, API_HOST: '0.0.0.0' }).host, '0.0.0.0');
  for (const API_HOST of ['', ' ', 'x y', 'x'.repeat(256)]) {
    assert.throws(() => readConfig({ ...base, API_HOST }), /API_HOST/);
  }
});
test('readConfig применяет безопасные значения NODE_ENV, LOG_LEVEL и RELEASE_VERSION', () => {
  const c = readConfig(base);
  assert.equal(c.environment, 'development');
  assert.equal(c.logLevel, 'info');
  assert.equal(c.releaseVersion, '0.0.0-local');
  assert.equal(
    readConfig({ ...base, NODE_ENV: 'production', LOG_LEVEL: 'error', RELEASE_VERSION: '1.0.0' })
      .environment,
    'production',
  );
});
test('readConfig отклоняет неизвестные environment, log level и release version', () => {
  for (const extra of [
    { NODE_ENV: 'prod' },
    { LOG_LEVEL: 'trace' },
    { RELEASE_VERSION: 'bad version' },
    { RELEASE_VERSION: '' },
    { RELEASE_VERSION: 'a'.repeat(65) },
  ]) {
    assert.throws(() => readConfig({ ...base, ...extra }));
  }
});
test('readConfig запрещает ENABLE_DEBUG_RESET=true в production', () => {
  assert.throws(
    () => readConfig({ ...base, NODE_ENV: 'production', ENABLE_DEBUG_RESET: 'true' }),
    /production/,
  );
});
