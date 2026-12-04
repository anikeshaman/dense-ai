-- Dense AI: Rater Onboarding, Verification, Rater Dashboard & Admin Panel Schema

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Users (RATER | ADMIN)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null default 'RATER' check (role in ('RATER', 'ADMIN')),
  full_name text not null,
  is_suspended boolean not null default false,
  suspended_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_users_role on public.users (role);
create index if not exists idx_users_created_at on public.users (created_at desc);

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

-- 2. Rater Profiles & Onboarding Drafts
create table if not exists public.rater_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  phone text not null default '',
  country text not null default '',
  city_state text not null default '',
  skills text[] not null default '{}',
  languages text[] not null default '{}',
  education text not null default '',
  experience_years numeric(4,1) not null default 0,
  domains text[] not null default '{}',
  linkedin_url text not null default '',
  portfolio_url text,
  resume_url text,
  availability_hours integer not null default 20,
  expected_hourly_rate numeric(10,2),
  payment_method text check (payment_method in ('BANK', 'UPI', 'PAYPAL')),
  payment_details jsonb not null default '{}'::jsonb,
  status text not null default 'EMAIL_PENDING'
    check (status in ('EMAIL_PENDING', 'EMAIL_VERIFIED', 'SUBMITTED', 'APPROVED', 'REJECTED', 'NEEDS_MORE_INFO')),
  rejection_reason text,
  verified_at timestamptz,
  verified_by uuid references public.users(id) on delete set null,
  verified_banner_seen boolean not null default false,
  draft_step integer not null default 2 check (draft_step between 1 and 4),
  quality_score numeric(5,2) not null default 0,
  accuracy_score numeric(5,2) not null default 0,
  notification_prefs jsonb not null default '{"emailUpdates": true, "projectAlerts": true}'::jsonb,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_rater_profiles_status on public.rater_profiles (status);
create index if not exists idx_rater_profiles_submitted_at on public.rater_profiles (submitted_at desc);
create index if not exists idx_rater_profiles_skills on public.rater_profiles using gin (skills);
create index if not exists idx_rater_profiles_languages on public.rater_profiles using gin (languages);
create index if not exists idx_rater_profiles_domains on public.rater_profiles using gin (domains);

drop trigger if exists trg_rater_profiles_updated_at on public.rater_profiles;
create trigger trg_rater_profiles_updated_at
  before update on public.rater_profiles
  for each row execute function public.set_updated_at();

-- 3. Email OTPs (hashed only)
create table if not exists public.email_otps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  email text not null,
  otp_hash text not null,
  attempts integer not null default 0,
  resend_count integer not null default 0,
  last_sent_at timestamptz not null default now(),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_email_otps_user_created on public.email_otps (user_id, created_at desc);
create index if not exists idx_email_otps_email_created on public.email_otps (email, created_at desc);

-- 4. Job Roles / Openings
create table if not exists public.job_roles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  required_skills text[] not null default '{}',
  languages text[] not null default '{}',
  domain text not null,
  raters_needed integer not null default 1 check (raters_needed >= 1),
  pay_rate numeric(10,2) not null default 0 check (pay_rate >= 0),
  duration text not null default '',
  deadline timestamptz,
  status text not null default 'OPEN' check (status in ('OPEN', 'CLOSED')),
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_job_roles_status on public.job_roles (status);
create index if not exists idx_job_roles_domain on public.job_roles (domain);

drop trigger if exists trg_job_roles_updated_at on public.job_roles;
create trigger trg_job_roles_updated_at
  before update on public.job_roles
  for each row execute function public.set_updated_at();

-- 5. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  job_role_id uuid references public.job_roles(id) on delete set null,
  title text not null,
  description text not null,
  domain text not null,
  required_skills text[] not null default '{}',
  languages text[] not null default '{}',
  pay_rate numeric(10,2) not null default 0 check (pay_rate >= 0),
  duration text not null default '',
  deadline timestamptz,
  status text not null default 'DRAFT' check (status in ('DRAFT', 'ACTIVE', 'COMPLETED')),
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status on public.projects (status);
create index if not exists idx_projects_job_role on public.projects (job_role_id);
create index if not exists idx_projects_skills on public.projects using gin (required_skills);
create index if not exists idx_projects_languages on public.projects using gin (languages);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- 6. Project Applications
create table if not exists public.project_applications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  rater_id uuid not null references public.users(id) on delete cascade,
  note text,
  status text not null default 'APPLIED'
    check (status in ('APPLIED', 'SHORTLISTED', 'SELECTED', 'REJECTED')),
  reviewed_by uuid references public.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, rater_id)
);

create index if not exists idx_project_apps_project on public.project_applications (project_id, status);
create index if not exists idx_project_apps_rater on public.project_applications (rater_id, created_at desc);

drop trigger if exists trg_project_applications_updated_at on public.project_applications;
create trigger trg_project_applications_updated_at
  before update on public.project_applications
  for each row execute function public.set_updated_at();

-- 7. Project Assignments
create table if not exists public.project_assignments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  rater_id uuid not null references public.users(id) on delete cascade,
  assigned_by uuid references public.users(id) on delete set null,
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'COMPLETED', 'REMOVED')),
  assigned_at timestamptz not null default now(),
  unique (project_id, rater_id)
);

create index if not exists idx_project_assignments_rater on public.project_assignments (rater_id, status);
create index if not exists idx_project_assignments_project on public.project_assignments (project_id);

-- 8. Tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  rater_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  instructions text not null default '',
  status text not null default 'TODO'
    check (status in ('TODO', 'IN_PROGRESS', 'SUBMITTED', 'REVIEWED')),
  submission_notes text,
  quality_score numeric(5,2) check (quality_score is null or (quality_score >= 0 and quality_score <= 100)),
  reviewer_feedback text,
  due_date timestamptz,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tasks_rater_status on public.tasks (rater_id, status);
create index if not exists idx_tasks_project on public.tasks (project_id);

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- 9. Payments
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  rater_id uuid not null references public.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'USD',
  description text not null default '',
  status text not null default 'PENDING' check (status in ('PENDING', 'PAID')),
  reference text,
  paid_at timestamptz,
  paid_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_rater_status on public.payments (rater_id, status);
create index if not exists idx_payments_created_at on public.payments (created_at desc);

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- 10. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null default 'INFO',
  title text not null,
  message text not null,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_read on public.notifications (user_id, is_read, created_at desc);

-- 11. Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created on public.audit_logs (created_at desc);
create index if not exists idx_audit_logs_actor on public.audit_logs (actor_id);

-- 12. Email Logs
create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  to_email text not null,
  subject text not null,
  template text not null,
  status text not null check (status in ('SENT', 'FAILED', 'SKIPPED')),
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_email_logs_created on public.email_logs (created_at desc);

-- 13. Support Tickets
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  subject text not null,
  message text not null,
  status text not null default 'OPEN' check (status in ('OPEN', 'IN_PROGRESS', 'RESOLVED')),
  admin_reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_support_tickets_user on public.support_tickets (user_id, created_at desc);

drop trigger if exists trg_support_tickets_updated_at on public.support_tickets;
create trigger trg_support_tickets_updated_at
  before update on public.support_tickets
  for each row execute function public.set_updated_at();

-- 14. App Settings
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Enable RLS on all public tables (server uses service_role; anon/authenticated have no direct REST access)
alter table public.users enable row level security;
alter table public.rater_profiles enable row level security;
alter table public.email_otps enable row level security;
alter table public.job_roles enable row level security;
alter table public.projects enable row level security;
alter table public.project_applications enable row level security;
alter table public.project_assignments enable row level security;
alter table public.tasks enable row level security;
alter table public.payments enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;
alter table public.email_logs enable row level security;
alter table public.support_tickets enable row level security;
alter table public.app_settings enable row level security;
