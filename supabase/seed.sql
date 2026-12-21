-- Seed data: projects (from GitHub + CV + Super Krishak) and skills.
-- Re-running updates existing rows by slug / (group_name, name).

insert into public.projects
  (slug, title, summary, stack, category, year, role, repo_url, live_url, featured, sort_order)
values
  ('super-krishak', 'Super Krishak',
   'Gham Power''s web platform for farmers. I lead the product and co-built it with one developer.',
   array['TypeScript','Django','AWS'], 'product', 2026, 'Project lead & co-developer',
   null, null, true, 0),

  ('medicheck-pro', 'MediCheck Pro',
   'Playwright framework that checks patient-claim data in SQLite against the web UI and files a Jira bug automatically when they disagree.',
   array['TypeScript','Playwright','SQLite','Jira REST API','GitHub Actions'], 'quality', 2026, 'Solo',
   'https://github.com/Nirmalkhadka/MediCheck-Pro-Automated-Healthcare-Data-Validation-E2E-Testing-Framework',
   null, true, 1),

  ('unifinder', 'UniFinder',
   'Helps Nepali students find universities abroad that fit their profile, with AI recommendations, peer consultations and an admin dashboard.',
   array['React','Bootstrap','SCSS','Axios','EmailJS'], 'product', 2025, 'Frontend, end to end',
   'https://github.com/Nirmalkhadka/Uni-Finder', 'https://uni-finder-liart.vercel.app', true, 2),

  ('healthclaims-etl', 'HealthClaims ETL Pipeline',
   'Ingests raw insurance-claim CSVs, validates and transforms them, loads SQLite, and serves reports and a Streamlit dashboard.',
   array['Python','pandas','SQLite','Streamlit'], 'quality', 2026, 'Solo',
   'https://github.com/Nirmalkhadka/healthclaims-etl-pipeline', null, false, 3),

  ('signup-flow-automation', 'Signup flow automation',
   'Playwright suite that completes a multi-step signup with OTP, file upload and login checks, with a published HTML report.',
   array['Playwright','Node.js'], 'quality', 2026, 'Solo',
   'https://github.com/Nirmalkhadka/QA-TASK-VIRT', 'https://nirmalkhadka.github.io/QA-TASK-VIRT/', false, 4),

  ('storefront', 'Storefront',
   'E-commerce catalogue with search, filters, sorting and pagination, split cleanly into server and client components.',
   array['Next.js','TypeScript'], 'product', 2025, 'Solo',
   'https://github.com/Nirmalkhadka/Storefront', 'https://storefront-two-kappa.vercel.app', false, 5),

  ('ev-station-finder', 'EV Station Finder',
   'Map of EV charging stations in Nepal with slot booking, so drivers stop queueing. Built with my team in sixth semester.',
   array['Node.js','Express','MongoDB','Leaflet'], 'product', 2024, 'Team project',
   'https://github.com/Nirmalkhadka/EV-Station-Finder-Website', null, false, 6),

  ('selenium-signup-otp', 'Signup automation with Selenium',
   'Python script that runs a full signup and reads the OTP from Gmail over IMAP.',
   array['Python','Selenium','IMAP'], 'quality', 2025, 'Solo',
   'https://github.com/Nirmalkhadka/signup-automation-selenium', null, false, 7)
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
  ('Frontend', 'Tailwind CSS', 4),
  ('Frontend', 'Bootstrap', 5),
  ('Backend & data', 'Django', 100),
  ('Backend & data', 'Node.js', 101),
  ('Backend & data', 'Express', 102),
  ('Backend & data', 'REST APIs', 103),
  ('Backend & data', 'Python', 104),
  ('Backend & data', 'SQL', 105),
  ('Backend & data', 'MongoDB', 106),
  ('Cloud & delivery', 'AWS', 200),
  ('Cloud & delivery', 'Vercel', 201),
  ('Cloud & delivery', 'GitHub Actions', 202),
  ('Cloud & delivery', 'Git', 203),
  ('Quality', 'Playwright', 300),
  ('Quality', 'Selenium', 301),
  ('Quality', 'Postman', 302),
  ('Quality', 'Jira', 303),
  ('Quality', 'Test case design', 304),
  ('Quality', 'UAT', 305)
on conflict (group_name, name) do update set sort_order = excluded.sort_order;
