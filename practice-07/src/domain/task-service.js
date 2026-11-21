export function validateTaskDraft(draft, categories) {
  const title = typeof draft.title === 'string' ? draft.title.trim() : '';
  const { priority } = draft;
  const rawCategory = draft.categoryId;
  const categoryId = typeof rawCategory === 'number' ||
    (typeof rawCategory === 'string' && rawCategory.trim() !== '') ? Number(rawCategory) : NaN;
  const errors = {};

  if (title.length < 1 || title.length > 100) {
    errors.title = 'Введите название от 1 до 100 символов.';
  }
  if (!['low', 'medium', 'high'].includes(priority)) {
    errors.priority = 'Выберите приоритет.';
  }
  if (!Number.isInteger(categoryId) || !categories.some(category => category.id === categoryId)) {
    errors.categoryId = 'Выберите существующую категорию.';
  }

  return { valid: Object.keys(errors).length === 0, value: { title, priority, categoryId }, errors };
}

export function selectTasks(tasks, filters) {
  const query = filters.q.trim().toLowerCase();
  return tasks.filter(task =>
    task.title.toLowerCase().includes(query) &&
    (!filters.completed || String(task.completed) === filters.completed) &&
    (!filters.priority || task.priority === filters.priority) &&
    (!filters.categoryId || String(task.categoryId) === filters.categoryId)
  );
}

export function getTaskStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  return { total, completed, active: total - completed };
}

export function addTask(tasks, { title, priority, categoryId }, id) {
  if (!Number.isInteger(id) || id <= 0 || tasks.some(task => task.id === id)) {
    throw new Error('Некорректный или занятый идентификатор задачи.');
  }
  return [...tasks, { id, title, priority, categoryId, completed: false }];
}

export function updateTask(tasks, id, { title, priority, categoryId }) {
  return tasks.map(task => task.id === id ? { ...task, title, priority, categoryId } : task);
}

export function toggleTask(tasks, id) {
  return tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
}

export function removeTask(tasks, id) {
  return tasks.filter(task => task.id !== id);
}
