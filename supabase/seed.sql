-- Seed data: projects and skills.
-- Re-running updates existing rows by slug / (group_name, name).

insert into public.projects
  (slug, title, summary, stack, category, year, role, repo_url, live_url, featured, sort_order)
values
  ('unifinder', 'UniFinder',
   'React frontend for students exploring universities abroad, with responsive pages, profile and recommendation flows, API requests, consultations, and user-management dashboards.',
   array['React','Bootstrap','SCSS','Axios','EmailJS'], 'product', 2025, 'Frontend, end to end',
   'https://github.com/Nirmalkhadka/Uni-Finder', 'https://uni-finder-liart.vercel.app', true, 2),

  ('storefront', 'Storefront',
   'Next.js and TypeScript storefront with reusable components, interactive search, filtering, sorting, pagination, product details, loading skeletons, and cart actions.',
   array['Next.js','TypeScript','React','CSS','Component architecture'], 'product', 2025, 'Solo',
   'https://github.com/Nirmalkhadka/Storefront', 'https://storefront-two-kappa.vercel.app', true, 0),

  ('ev-station-finder', 'EV Slot Finder',
   'Team-built responsive web app for finding EV charging stations on an interactive map, registering stations, and booking a charging slot.',
   array['HTML','CSS','JavaScript','Leaflet','OpenStreetMap','Node.js','Express','MongoDB'], 'product', 2024, 'Team project',
   'https://github.com/Nirmalkhadka/EV-Station-Finder-Website', 'https://ev-slot-finder.netlify.app/', true, 1)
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
  ('Frontend', 'Reusable components', 5),
  ('Design & integration', 'Figma-to-UI', 100),
  ('Design & integration', 'REST APIs', 101),
  ('Design & integration', 'Axios', 102),
  ('Design & integration', 'Forms', 103),
  ('Design & integration', 'Search & filtering', 104),
  ('Design & integration', 'Dashboards', 105),
  ('Design & integration', 'Loading states', 106),
  ('Quality & collaboration', 'Git', 200),
  ('Quality & collaboration', 'GitHub', 201),
  ('Quality & collaboration', 'Debugging', 202),
  ('Quality & collaboration', 'Playwright', 203),
  ('Quality & collaboration', 'Postman', 204),
  ('Quality & collaboration', 'Jira', 205),
  ('Quality & collaboration', 'Test cases', 206),
  ('Quality & collaboration', 'UAT', 207)
on conflict (group_name, name) do update set sort_order = excluded.sort_order;
