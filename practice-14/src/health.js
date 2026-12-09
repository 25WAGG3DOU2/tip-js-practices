import { Router } from 'express';
export function createHealthRouter({
  store,
  releaseVersion = '0.0.0-local',
  lifecycle = { stopping: false },
} = {}) {
  const router = Router();
  router.get('/live', (req, res) => res.json({ status: 'ok' }));
  router.get('/ready', async (req, res) => {
    let ready = false;
    if (!lifecycle.stopping) {
      try {
        ready = await store.ping();
      } catch {
        ready = false;
      }
    }
    ready = ready && !lifecycle.stopping;
    res
      .status(ready ? 200 : 503)
      .json({ status: ready ? 'ready' : 'not_ready', version: releaseVersion });
  });
  return router;
}
