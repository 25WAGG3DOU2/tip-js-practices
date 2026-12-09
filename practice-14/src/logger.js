import { randomUUID } from 'node:crypto';
const ranks = { debug: 0, info: 1, warn: 2, error: 3 };
const hidden = /^(password|authorization|cookie|connectionString)$/i;
function redact(value) {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        hidden.test(key) ? '[REDACTED]' : redact(item),
      ]),
    );
  }
  return value;
}
export function createLogger({
  level = 'info',
  output = (line) => process.stdout.write(line),
  clock = () => new Date(),
} = {}) {
  return Object.fromEntries(
    Object.keys(ranks).map((name) => [
      name,
      (event, fields = {}) => {
        if (ranks[name] < ranks[level]) {
          return;
        }
        output(
          JSON.stringify({
            ...redact(fields),
            timestamp: new Date(clock()).toISOString(),
            level: name,
            event,
          }) + '\n',
        );
      },
    ]),
  );
}
export function requestLogger({
  logger,
  createRequestId = randomUUID,
  clock = () => performance.now(),
} = {}) {
  return (req, res, next) => {
    const requestId = createRequestId();
    const start = clock();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    res.once('finish', () =>
      logger.info('http_request', {
        requestId,
        method: req.method,
        path: req.originalUrl.split('?')[0],
        status: res.statusCode,
        durationMs: Math.max(0, clock() - start),
      }),
    );
    next();
  };
}
