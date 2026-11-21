import { priorityLabels } from '../priority-labels.js';

const emptyFilters = { q: '', completed: '', priority: '', categoryId: '' };

export default function TaskFilters({ filters, categories, onChange }) {
  function handleChange({ target: { name, value } }) {
    onChange({ ...filters, [name]: value });
  }

  return (
    <section aria-label="Фильтры">
      <h2>Фильтры</h2>
      <label htmlFor="filter-query">Поиск по названию</label>
      <input id="filter-query" name="q" type="search" value={filters.q} onChange={handleChange} />

      <label htmlFor="filter-status">Статус</label>
      <select id="filter-status" name="completed" value={filters.completed} onChange={handleChange}>
        <option value="">Все статусы</option>
        <option value="false">В работе</option>
        <option value="true">Выполнена</option>
      </select>

      <label htmlFor="filter-priority">Приоритет</label>
      <select id="filter-priority" name="priority" value={filters.priority} onChange={handleChange}>
        <option value="">Все приоритеты</option>
        {Object.entries(priorityLabels).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      <label htmlFor="filter-category">Категория</label>
      <select id="filter-category" name="categoryId" value={filters.categoryId} onChange={handleChange}>
        <option value="">Все категории</option>
        {categories.map(category => (
          <option key={category.id} value={category.id}>{category.name}</option>
        ))}
      </select>
      <div><button type="button" onClick={() => onChange(emptyFilters)}>Сбросить фильтры</button></div>
    </section>
  );
}
