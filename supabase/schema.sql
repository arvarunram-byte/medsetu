-- MedSetu schema: coordination platform for international medical travel to India.
-- Run in the Supabase SQL editor in order. Seed data lives in seed.sql.

create extension if not exists pgcrypto;

-- ============================================================
-- Enums
-- ============================================================
create type user_role as enum ('patient', 'staff', 'admin');
create type lead_status as enum ('new', 'contacted', 'qualified', 'converted', 'archived');
create type case_stage as enum (
  'enquiry', 'consultation', 'quote_confirmation', 'visa', 'travel_arrival',
  'treatment', 'recovery_aftercare', 'followup_departure'
);
create type case_status as enum ('open', 'on_hold', 'completed', 'cancelled');
create type visa_status as enum ('not_started', 'documents_pending', 'applied', 'approved', 'rejected');
create type appointment_status as enum ('scheduled', 'completed', 'cancelled');
create type payment_status as enum ('pending', 'paid', 'refunded');
create type payment_kind as enum ('coordination_fee', 'hospital_advance', 'travel', 'other');
create type document_status as enum ('pending', 'verified', 'rejected');

-- ============================================================
-- Tables
-- ============================================================
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null,
  phone text,
  role user_role not null default 'patient',
  created_at timestamptz not null default now()
);

create table hospitals (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  city text not null,
  accreditations text[] not null default '{}',
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table treatments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  description text not null default '',
  typical_stay_days int not null default 7,
  us_price_usd int not null,
  india_price_inr int not null,
  created_at timestamptz not null default now()
);

create table hospital_treatments (
  hospital_id uuid not null references hospitals (id) on delete cascade,
  treatment_id uuid not null references treatments (id) on delete cascade,
  price_inr int not null,
  stay_days int not null default 7,
  primary key (hospital_id, treatment_id)
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  country text,
  treatment_id uuid references treatments (id),
  message text,
  status lead_status not null default 'new',
  source text not null default 'website',
  ip_hash text,
  case_id uuid,
  created_at timestamptz not null default now()
);

create table patients (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references profiles (id) on delete cascade,
  country text,
  created_at timestamptz not null default now()
);

create sequence case_number_seq start 1001;

create table cases (
  id uuid primary key default gen_random_uuid(),
  case_number text not null unique default (
    'MS-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('case_number_seq')::text, 4, '0')
  ),
  patient_id uuid not null references patients (id) on delete cascade,
  hospital_id uuid references hospitals (id),
  treatment_id uuid references treatments (id),
  coordinator_id uuid references profiles (id),
  stage case_stage not null default 'enquiry',
  status case_status not null default 'open',
  quote_total_inr int not null default 0,
  expected_arrival date,
  next_appointment_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table quotes (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases (id) on delete cascade,
  hospital_id uuid references hospitals (id),
  total_inr int not null default 0,
  is_final boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create table quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references quotes (id) on delete cascade,
  description text not null,
  amount_inr int not null,
  sort int not null default 0
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases (id) on delete cascade,
  uploaded_by uuid not null references profiles (id),
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  category text not null default 'medical_report',
  status document_status not null default 'pending',
  verified_by uuid references profiles (id),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table appointments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases (id) on delete cascade,
  title text not null,
  doctor_name text,
  scheduled_at timestamptz not null,
  mode text not null default 'video',
  status appointment_status not null default 'scheduled',
  notes text,
  created_at timestamptz not null default now()
);

create table visas (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null unique references cases (id) on delete cascade,
  status visa_status not null default 'not_started',
  application_ref text,
  notes text,
  updated_at timestamptz not null default now()
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases (id) on delete cascade,
  amount_inr int not null,
  kind payment_kind not null default 'coordination_fee',
  status payment_status not null default 'pending',
  reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases (id) on delete cascade,
  sender_id uuid not null references profiles (id),
  body text not null,
  is_internal boolean not null default false,
  created_at timestamptz not null default now()
);

create table activity_log (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references cases (id) on delete set null,
  actor_id uuid references profiles (id),
  action text not null,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index cases_patient_idx on cases (patient_id);
create index cases_status_idx on cases (status, stage);
create index leads_status_idx on leads (status, created_at desc);
create index messages_case_idx on messages (case_id, created_at);

-- Keep cases.updated_at fresh.
create function touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger cases_touch before update on cases
for each row execute function touch_updated_at();

-- ============================================================
-- Auth helpers (security definer so RLS policies can call them
-- without recursion on profiles).
-- ============================================================
create function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role in ('staff', 'admin')
  );
$$;

create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  );
$$;

create function owns_case(p_case_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from cases c
    join patients p on p.id = c.patient_id
    where c.id = p_case_id and p.profile_id = auth.uid()
  );
$$;

revoke execute on function is_staff(), is_admin(), owns_case(uuid) from anon;

-- New signups become patients with a matching profile.
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'patient'
  );
  insert into patients (profile_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function handle_new_user();

-- Role changes only by an admin.
create function protect_roles() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.role is distinct from new.role and not is_admin() then
    raise exception 'Role changes are only allowed by an administrator';
  end if;
  return new;
end $$;

create trigger profiles_protect_role before update on profiles
for each row execute function protect_roles();

-- ============================================================
-- Row level security — every table.
-- ============================================================
alter table profiles enable row level security;
alter table hospitals enable row level security;
alter table treatments enable row level security;
alter table hospital_treatments enable row level security;
alter table leads enable row level security;
alter table patients enable row level security;
alter table cases enable row level security;
alter table quotes enable row level security;
alter table quote_items enable row level security;
alter table documents enable row level security;
alter table appointments enable row level security;
alter table visas enable row level security;
alter table payments enable row level security;
alter table messages enable row level security;
alter table activity_log enable row level security;

-- profiles: read own, admins read all; email/name updatable by self; role handled by trigger.
create policy profiles_select_self on profiles for select using (id = auth.uid() or is_staff());
create policy profiles_update_self on profiles for update using (id = auth.uid() or is_admin());

-- Catalogue is public and read-only from the client; staff manage it via console.
create policy hospitals_public_read on hospitals for select using (is_active or is_staff());
create policy hospitals_staff_write on hospitals for all using (is_staff()) with check (is_staff());
create policy treatments_public_read on treatments for select using (true);
create policy treatments_staff_write on treatments for all using (is_staff()) with check (is_staff());
create policy hospital_treatments_public_read on hospital_treatments for select using (true);
create policy hospital_treatments_staff_write on hospital_treatments for all using (is_staff()) with check (is_staff());

-- Leads: no direct inserts from the client at all — the rate-limited
-- submit_enquiry RPC is the only door in. Staff see and manage everything.
create policy leads_staff_select on leads for select using (is_staff());
create policy leads_staff_update on leads for update using (is_staff()) with check (is_staff());
create policy leads_staff_delete on leads for delete using (is_admin());

-- Patients: a patient row exists only for one's own profile.
create policy patients_select_own on patients for select using (profile_id = auth.uid() or is_staff());
create policy patients_update_own on patients for update using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- Cases: patient sees own; staff see all; staff-only writes.
create policy cases_select on cases for select using (owns_case(id) or is_staff());
create policy cases_staff_insert on cases for insert with check (is_staff());
create policy cases_staff_update on cases for update using (is_staff()) with check (is_staff());
create policy cases_staff_delete on cases for delete using (is_admin());

-- Quotes and items follow case access.
create policy quotes_select on quotes for select using (owns_case(case_id) or is_staff());
create policy quotes_staff_write on quotes for all using (is_staff()) with check (is_staff());
create policy quote_items_select on quote_items for select using (
  exists (select 1 from quotes q where q.id = quote_id and (owns_case(q.case_id) or is_staff()))
);
create policy quote_items_staff_write on quote_items for all using (is_staff()) with check (is_staff());

-- Documents: case members can read; both may upload to their own case; staff verify.
create policy documents_select on documents for select using (owns_case(case_id) or is_staff());
create policy documents_member_insert on documents for insert with check (owns_case(case_id) or is_staff());
create policy documents_staff_update on documents for update using (is_staff()) with check (is_staff());

-- Appointments, visas, payments: read for case members, write for staff.
create policy appointments_select on appointments for select using (owns_case(case_id) or is_staff());
create policy appointments_staff_write on appointments for all using (is_staff()) with check (is_staff());
create policy visas_select on visas for select using (owns_case(case_id) or is_staff());
create policy visas_staff_write on visas for all using (is_staff()) with check (is_staff());
create policy payments_select on payments for select using (owns_case(case_id) or is_staff());
create policy payments_staff_write on payments for all using (is_staff()) with check (is_staff());

-- Messages: case members read non-internal; staff read everything; members post.
create policy messages_select on messages for select using (
  (owns_case(case_id) and not is_internal) or is_staff()
);
create policy messages_member_insert on messages for insert with check (
  (owns_case(case_id) and not is_internal) or is_staff()
);

-- Audit log: append-only. Staff read; authenticated users append via the app;
-- nobody updates or deletes.
create policy activity_staff_select on activity_log for select using (is_staff());
create policy activity_insert on activity_log for insert to authenticated with check (auth.uid() is not null);
revoke update, delete on activity_log from authenticated, anon;

-- ============================================================
-- Rate-limited public enquiry RPC (the only anon write path).
-- ============================================================
create function submit_enquiry(
  p_full_name text,
  p_email text,
  p_phone text,
  p_country text,
  p_treatment_id uuid,
  p_message text,
  p_ip_hash text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_lead_id uuid;
begin
  if p_full_name is null or length(btrim(p_full_name)) < 2 or length(p_full_name) > 120 then
    raise exception 'Please enter your full name';
  end if;
  if p_email is null or p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Please enter a valid email address';
  end if;
  if p_message is not null and length(p_message) > 2000 then
    raise exception 'Message is too long';
  end if;

  if p_ip_hash is not null and (
    select count(*) from leads
    where ip_hash = p_ip_hash and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'Too many enquiries from this connection. Please try again later.';
  end if;

  insert into leads (full_name, email, phone, country, treatment_id, message, ip_hash)
  values (
    btrim(p_full_name), lower(btrim(p_email)), nullif(btrim(p_phone), ''),
    nullif(btrim(p_country), ''), p_treatment_id,
    nullif(btrim(coalesce(p_message, '')), ''), p_ip_hash
  )
  returning id into v_lead_id;

  return v_lead_id;
end $$;

revoke execute on function submit_enquiry(text, text, text, text, uuid, text, text) from authenticated;
grant execute on function submit_enquiry(text, text, text, text, uuid, text, text) to anon;

-- ============================================================
-- Storage: private bucket for case documents.
-- ============================================================
insert into storage.buckets (id, name, public)
values ('case-documents', 'case-documents', false)
on conflict (id) do nothing;

-- Path convention: <auth.uid()>/<case_id>/<filename>.
create policy case_docs_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'case-documents'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (
    is_staff()
    or exists (
      select 1 from cases c join patients p on p.id = c.patient_id
      where c.id::text = (storage.foldername(name))[2] and p.profile_id = auth.uid()
    )
  )
);

create policy case_docs_select on storage.objects for select to authenticated using (
  bucket_id = 'case-documents'
  and (
    is_staff()
    or (storage.foldername(name))[1] = auth.uid()::text
    or exists (
      select 1 from cases c join patients p on p.id = c.patient_id
      where c.id::text = (storage.foldername(name))[2] and p.profile_id = auth.uid()
    )
  )
);

create policy case_docs_staff_update on storage.objects for update to authenticated using (
  bucket_id = 'case-documents' and is_staff()
);
create policy case_docs_staff_delete on storage.objects for delete to authenticated using (
  bucket_id = 'case-documents' and is_staff()
);
