-- Seed data: projects and skills.
-- Re-running updates existing rows by slug / (group_name, name).

insert into public.projects
  (slug, title, summary, stack, category, year, role, repo_url, live_url, featured, sort_order)
values
  ('unifinder', 'UniFinder',
   'React frontend for students exploring universities abroad, with responsive pages, profile and recommendation flows, API requests, and user dashboards.',
   array['React','Bootstrap','SCSS','Axios','EmailJS'], 'product', 2025, 'Frontend, end to end',
   'https://github.com/Nirmalkhadka/Uni-Finder', 'https://uni-finder-liart.vercel.app', true, 0),

  ('storefront', 'Storefront',
   'Next.js and TypeScript storefront with interactive search, filtering, sorting, pagination, server-rendered product details, and cart actions.',
   array['Next.js','TypeScript'], 'product', 2025, 'Solo',
   'https://github.com/Nirmalkhadka/Storefront', 'https://storefront-two-kappa.vercel.app', true, 1)
on conflict (slug) do update set
  title = excluded.title,
  summary = excluded.summary,
  stack = excluded.stack,
  category = excluded.category,
  year = excluded.year,
  role = excluded.role,
  repo_url = excluded.repo_url,
  live_url = excluded.live_url,
  featured = excluded.featured,
  sort_order = excluded.sort_order;

insert into public.skills (group_name, name, sort_order)
values
  ('Frontend', 'TypeScript', 0),
  ('Frontend', 'JavaScript', 1),
  ('Frontend', 'React', 2),
  ('Frontend', 'Next.js', 3),
  ('Frontend', 'Responsive UI', 4),
  ('Frontend', 'Bootstrap, SCSS', 5),
  ('APIs & collaboration', 'REST APIs', 100),
  ('APIs & collaboration', 'Axios', 101),
  ('APIs & collaboration', 'Git', 102),
  ('APIs & collaboration', 'GitHub', 103),
  ('Testing & quality', 'Playwright', 200),
  ('Testing & quality', 'Postman', 201),
  ('Testing & quality', 'Jira', 202),
  ('Testing & quality', 'Test cases', 203),
  ('Testing & quality', 'UAT', 204)
on conflict (group_name, name) do update set sort_order = excluded.sort_order;
