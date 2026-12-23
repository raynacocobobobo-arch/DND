-- Additive migration for the existing owner-scoped tasks table.
-- Existing RLS policies and grants continue to protect this column.
alter table public.hermes_tasks
  add column if not exists execution jsonb not null
  default '{"dependencyIds":[],"workLog":[]}'::jsonb;
notify pgrst, 'reload schema';
