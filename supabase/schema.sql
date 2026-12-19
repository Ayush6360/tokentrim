-- TokenTrim tables. Run once in the Supabase SQL editor.
-- Reports and leads are separate so the public share page (which reads only
-- `reports`) can never show an email or company name.

create table if not exists reports (
  id text primary key,
  workload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id bigint generated always as identity primary key,
  report_id text not null references reports (id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  intent text not null check (intent in ('save', 'call', 'price_alert')),
  created_at timestamptz not null default now()
);

-- Row-level security on, with no policies: the public anon key can read or write nothing.
-- Only the server, using the service role key, can touch these tables.
alter table reports enable row level security;
alter table leads enable row level security;
