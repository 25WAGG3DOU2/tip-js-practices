-- Q1: список с категорией
SELECT t.*, c.name AS category_name FROM public.tasks t JOIN public.categories c ON c.id=t.category_id ORDER BY t.id;
-- Q2: активные high в категории 2
SELECT * FROM public.tasks WHERE NOT completed AND priority='high' AND category_id=2 ORDER BY id;
-- Q3: буквальный поиск без учёта регистра
SELECT * FROM public.tasks WHERE title ILIKE '%ПРОВЕР%' ORDER BY id;
-- Q4: включая пустые категории
SELECT c.id,c.name,count(t.id) AS total FROM public.categories c LEFT JOIN public.tasks t ON t.category_id=c.id GROUP BY c.id,c.name ORDER BY c.id;
-- Q5: два статуса по категориям
SELECT c.id,c.name,count(t.id) FILTER (WHERE t.completed) AS completed,count(t.id) FILTER (WHERE NOT t.completed) AS active FROM public.categories c LEFT JOIN public.tasks t ON t.category_id=c.id GROUP BY c.id,c.name ORDER BY c.id;
-- Q6: категории с четырьмя задачами и более
SELECT c.id,c.name,count(t.id) AS total FROM public.categories c LEFT JOIN public.tasks t ON t.category_id=c.id GROUP BY c.id,c.name HAVING count(t.id)>=4 ORDER BY c.id;
-- Q7: camelCase на границе API
SELECT id,title,completed,priority,category_id AS "categoryId" FROM public.tasks WHERE id=4 ORDER BY id;
