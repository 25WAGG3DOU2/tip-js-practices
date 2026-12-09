# История изменений

## 1.0.0 — 2026-12-09

### Добавлено

- CRUD задач с PostgreSQL, React-клиентом ПР8 и фильтрами.
- Liveness, readiness, JSON-логи и X-Request-Id.
- Завершение по SIGINT/SIGTERM, защита debug reset в production.
- Dockerfile, Compose, smoke и GitHub Actions.
- Вариант 4: readiness возвращает 503 с начала shutdown.

### Исправлено

- Smoke использует поддерживаемый фильтр priority вместо неизвестного limit.
- Rollback не скрывает исходную ошибку; client освобождается в finally.

### Статус

Локальные проверки пройдены. Контейнерная сборка и запуск CI ещё не подтверждены: Docker отсутствует, изменения не отправлялись на GitHub.
