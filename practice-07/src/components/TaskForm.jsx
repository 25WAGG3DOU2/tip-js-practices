import { useId, useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';
import { priorityLabels } from '../priority-labels.js';

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  const formId = useId();
  const emptyDraft = { title: '', priority: 'medium', categoryId: String(categories[0]?.id ?? '') };
  const [draft, setDraft] = useState(() => initialTask ? {
    title: initialTask.title,
    priority: initialTask.priority,
    categoryId: String(initialTask.categoryId),
  } : emptyDraft);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');

  function handleChange({ target: { name, value } }) {
    setDraft(previous => ({ ...previous, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    setSaveError('');
    if (!result.valid) return;

    if (onSave(result.value) === true) {
      setDraft(emptyDraft);
    } else {
      setSaveError('Не удалось сохранить задачу. Введённые данные остались в форме.');
    }
  }

  function handleCancel() {
    setDraft(emptyDraft);
    setErrors({});
    setSaveError('');
    onCancel();
  }

  function fieldProps(name) {
    return {
      id: `${formId}-${name}`,
      name,
      value: draft[name],
      onChange: handleChange,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? `${formId}-${name}-error` : undefined,
    };
  }

  function fieldError(name) {
    return errors[name] && <p id={`${formId}-${name}-error`} className="error">{errors[name]}</p>;
  }

  return (
    <section aria-label="Форма задачи">
      <h2>{initialTask ? 'Редактирование задачи' : 'Новая задача'}</h2>
      <form noValidate onSubmit={handleSubmit}>
        <label htmlFor={`${formId}-title`}>Название</label>
        <input {...fieldProps('title')} />
        {fieldError('title')}
        <label htmlFor={`${formId}-priority`}>Приоритет</label>
        <select {...fieldProps('priority')}>
          {Object.entries(priorityLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        {fieldError('priority')}
        <label htmlFor={`${formId}-categoryId`}>Категория</label>
        <select {...fieldProps('categoryId')}>
          {categories.map(category => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        {fieldError('categoryId')}
        <div className="actions">
          <button type="submit">{initialTask ? 'Сохранить' : 'Создать'}</button>
          <button type="button" onClick={handleCancel}>Отмена</button>
        </div>
        {saveError && <p role="alert">{saveError}</p>}
      </form>
    </section>
  );
}
