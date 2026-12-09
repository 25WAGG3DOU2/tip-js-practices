-- Вариант 4: high 5, medium 4, low 3.
SELECT priority,count(*) AS total FROM public.tasks GROUP BY priority
ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END;
