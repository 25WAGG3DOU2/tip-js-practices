import express, { Router } from 'express';
import { ApiError } from './errors.js';
import { parseFilters, parsePositiveId, validateTaskDraft } from './validation.js';

export function createRouter(store, { allowTaskCreation = false } = {}) {
  const router = Router({ caseSensitive: true });
  const readMethods = 'GET, HEAD, OPTIONS';

  router.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));

  router.get('/categories', (req, res) => {
    const data = store.listCategories();
    res.json({ data, meta: { total: data.length } });
  });

  router.get('/tasks', (req, res) => {
    const { searchParams } = new URL(req.originalUrl, 'http://localhost');
    const filters = parseFilters(searchParams);
    const data = store.listTasks(filters);
    res.json({ data, meta: { total: data.length, filters } });
  });

  router.get('/tasks/:id', (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) throw new ApiError(400, 'INVALID_ID', 'Некорректный ID задачи.');
    const data = store.getTask(id);
    if (!data) throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
    res.json({ data });
  });

  if (allowTaskCreation) {
    router.post('/tasks', express.json({ limit: '16kb' }), (req, res) => {
      const value = validateTaskDraft(req.body, store.listCategories());
      const data = store.addTask(value);
      res.location(`/api/tasks/${data.id}`).status(201).json({ data });
    });
  }

  for (const path of ['/health', '/categories', '/tasks', '/tasks/:id']) {
    router.all(path, (req, res) => {
      res.set('Allow', path === '/tasks' && allowTaskCreation ? `${readMethods}, POST` : readMethods);
      throw new ApiError(405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается для этого маршрута.');
    });
  }
  return router;
}
