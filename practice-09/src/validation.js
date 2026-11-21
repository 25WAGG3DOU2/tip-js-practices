import { ApiError } from './errors.js';

const priorities = ['low', 'medium', 'high'];

export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

export function parseFilters(searchParams) {
  const filters = { completed: null, priority: null, categoryId: null, q: '' };
  const seen = new Set();
  for (const [name, value] of searchParams) {
    if (!Object.hasOwn(filters, name) || seen.has(name)) {
      throw new ApiError(400, 'INVALID_QUERY', `Неизвестный или повторный параметр: ${name}.`);
    }
    seen.add(name);
    switch (name) {
      case 'completed':
        if (value === 'true' || value === 'false') {
          filters.completed = value === 'true';
          continue;
        }
        break;
      case 'priority':
        if (priorities.includes(value)) {
          filters.priority = value;
          continue;
        }
        break;
      case 'categoryId': {
        const id = parsePositiveId(value);
        if (id !== null) {
          filters.categoryId = id;
          continue;
        }
        break;
      }
      case 'q': {
        const query = value.trim();
        if (query.length <= 100) {
          filters.q = query;
          continue;
        }
        break;
      }
    }
    throw new ApiError(400, 'INVALID_QUERY', `Недопустимое значение параметра ${name}.`);
  }
  return filters;
}

export function validateTaskDraft(draft, categories) {
  const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
  const { priority, categoryId } = draft ?? {};
  const details = {};
  if (title.length < 1 || title.length > 100) {
    details.title = 'Введите название от 1 до 100 символов.';
  }
  if (!priorities.includes(priority)) details.priority = 'Выберите допустимый приоритет.';
  if (!categories.some(category => category.id === categoryId)) {
    details.categoryId = 'Укажите ID существующей категории.';
  }
  if (Object.keys(details).length > 0) {
    throw new ApiError(400, 'INVALID_TASK', 'Проверьте поля задачи.', details);
  }
  return { title, priority, categoryId };
}
