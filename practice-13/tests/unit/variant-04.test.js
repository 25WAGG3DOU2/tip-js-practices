import assert from 'node:assert/strict';
import test from 'node:test';
import { validateTaskInput } from '../../src/task-validation.js';
import { createPostgresStore } from '../../src/store.js';
test('Вариант 4: completed false проходит в SQL и сохраняется без потери остальных полей', async () => {
  const changes = validateTaskInput(
    { completed: false },
    { partial: true, categoryIds: new Set([2]) },
  );
  const expected = { id: 4, title: 'Прежнее', completed: false, priority: 'high', categoryId: 2 };
  const pool = {
    async query(query) {
      assert.deepEqual(query.values, [false, 4]);
      assert.match(query.text, /SET completed = \$1 WHERE id = \$2/);
      return { rows: [expected] };
    },
  };
  assert.deepEqual(await createPostgresStore(pool).updateTask(4, changes), expected);
});
