import { ApiError } from './errors.js';
import { jsonBody } from './json-body.js';
import { requireTask } from './task-resource.js';
import { validateTaskInput } from './task-validation.js';
export function registerWriteRoutes(router, store) {
  const validate = (body, partial = false) => validateTaskInput(body, {
    partial, categoryIds: new Set(store.listCategories().map(item => item.id)),
  });
  const missing = id => new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
  router.post('/tasks', ...jsonBody, (req, res) => {
    const task = store.createTask(validate(req.body));
    res.location(`/api/tasks/${task.id}`).status(201).json({ data: task });
  });
  router.patch('/tasks/:id', requireTask(store), ...jsonBody, (req, res) => {
    const task = store.updateTask(req.task.id, validate(req.body, true));
    if (!task) throw missing(req.task.id);
    res.json({ data: task });
  });
  router.delete('/tasks/:id', requireTask(store), (req, res) => {
    if (!store.deleteTask(req.task.id)) throw missing(req.task.id);
    res.status(204).end();
  });
}
