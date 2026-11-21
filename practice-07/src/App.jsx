import { useState } from 'react';
import { tasks as initialTasks, categories } from './data.js';
import { createInitialFilters } from './variant.js';
import { addTask, updateTask, toggleTask, removeTask, selectTasks, getTaskStats } from './domain/task-service.js';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStats from './components/TaskStats.jsx';

export default function App() {
  const [tasks, setTasks] = useState(() => initialTasks.map(task => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = tasks.find(task => task.id === editingId) ?? null;

  function handleSave(value) {
    if (editingId !== null) {
      if (!editingTask) return false;

      setTasks(previous => updateTask(previous, editingId, value));
      setEditingId(null);
      setMessage('Изменения сохранены.');
    } else {
      setTasks(previous => {
        const maxId = previous.reduce((max, task) => Math.max(max, task.id), 0);
        return addTask(previous, value, maxId + 1);
      });
      setMessage('Задача создана.');
    }

    return true;
  }

  function handleToggle(id) {
    setTasks(previous => toggleTask(previous, id));
    setMessage('Статус задачи изменён.');
  }

  function handleDelete(id) {
    if (!window.confirm('Удалить эту задачу?')) return;

    setTasks(previous => removeTask(previous, id));
    setEditingId(previous => previous === id ? null : previous);
    setMessage('Задача удалена.');
  }

  return (
    <main>
      <h1>Задачи на React</h1>
      <p>После обновления страницы восстанавливается исходный список задач.</p>
      <p role="status">{message}</p>
      <TaskStats stats={stats} />
      <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
      <TaskForm
        key={editingId ?? 'create'}
        categories={categories}
        initialTask={editingTask}
        onSave={handleSave}
        onCancel={() => setEditingId(null)}
      />
      <TaskList
        tasks={visibleTasks}
        categories={categories}
        onToggle={handleToggle}
        onEdit={setEditingId}
        onDelete={handleDelete}
      />
    </main>
  );
}
