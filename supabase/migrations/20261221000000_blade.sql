-- Blade: shared budgets with receipts, advances, payouts and donations.
-- All money is stored in paise (integer) so sums are exact.
--
-- How access works
--   * Tables are readable by org members only (RLS). Nobody can write to them directly,
--     apart from their own profile and payment details.
--   * Every change to money or membership goes through a function below that checks who is asking.
--   * People outside a public org read it through get_org() and get_ledger(), which leave out
--     receipt files, notes and payment details.

create type public.org_visibility as enum ('invite', 'public');
create type public.receipt_status as enum ('pending', 'approved', 'sent_back');
create type public.donation_status as enum ('pending', 'received', 'dismissed');
create type public.payment_method as enum ('upi', 'bank');
create type public.budget_kind as enum ('start', 'raise');

-- Up to 100 crore rupees, in paise. Catches typos and keeps every sum far inside bigint.
create domain public.paise as bigint check (value > 0 and value <= 100000000000);

------------------------------------------------------------------------------------------------
-- Tables
------------------------------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  created_at timestamptz not null default now()
);

create table public.payment_details (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  method public.payment_method not null,
  upi_id text check (upi_id ~ '^[A-Za-z0-9._-]{2,100}@[A-Za-z0-9.-]{2,64}$'),
  account_name text check (char_length(btrim(account_name)) between 1 and 100),
  account_number text check (account_number ~ '^[0-9]{6,18}$'),
  ifsc text check (ifsc ~ '^[A-Z]{4}0[A-Z0-9]{6}$'),
  updated_at timestamptz not null default now(),
  check (
    (method = 'upi' and upi_id is not null)
    or (method = 'bank' and account_name is not null and account_number is not null and ifsc is not null)
  )
);

create table public.orgs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(btrim(name)) between 2 and 60),
  visibility public.org_visibility not null,
  owner_id uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);
create index on public.orgs (owner_id);

create table public.org_invites (
  org_id uuid primary key references public.orgs (id) on delete cascade,
  token text not null unique default replace(gen_random_uuid()::text, '-', '')
);

create table public.org_members (
  org_id uuid not null references public.orgs (id) on delete cascade,
  user_id uuid not null references public.profiles (id),
  joined_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
create index on public.org_members (user_id);

create table public.join_requests (
  org_id uuid not null references public.orgs (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
create index on public.join_requests (user_id);

create table public.budget_entries (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  kind public.budget_kind not null,
  amount public.paise not null,
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);
create index on public.budget_entries (org_id);

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs (id) on delete cascade,
  amount public.paise not null,
  donor_name text check (char_length(donor_name) <= 60),
  message text check (char_length(message) <= 200),
  -- Goes in the UPI note so the owner can match the payment in their bank app.
  reference text not null default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  status public.donation_status not null default 'pending',
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  check ((status = 'pending') = (decided_at is null))
);
create index on public.donations (org_id, status);

create table public.advances (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null,
  user_id uuid not null,
  amount public.paise not null,
  created_at timestamptz not null default now(),
  foreign key (org_id, user_id) references public.org_members (org_id, user_id)
);
create index on public.advances (org_id, user_id);

create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null,
  user_id uuid not null,
  amount public.paise not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  -- Null when uploaded from a phone, where we don't ask for it.
  receipt_date date,
  file_path text not null,
  status public.receipt_status not null default 'pending',
  review_note text check (char_length(review_note) <= 300),
  -- Set on approval: from_advance + owed = amount.
  from_advance bigint not null default 0 check (from_advance >= 0),
  owed bigint not null default 0 check (owed >= 0),
  submitted_at timestamptz not null default now(),
  decided_at timestamptz,
  paid_at timestamptz,
  payment_reference text check (char_length(payment_reference) <= 60),
  foreign key (org_id, user_id) references public.org_members (org_id, user_id),
  check ((status = 'pending') = (decided_at is null)),
  check (status <> 'approved' or from_advance + owed = amount),
  check (paid_at is null or (status = 'approved' and owed > 0))
);
create index on public.receipts (org_id, status);
create index on public.receipts (user_id);

------------------------------------------------------------------------------------------------
-- Private helpers (this schema is not exposed by the API)
------------------------------------------------------------------------------------------------

create schema private;
grant usage on schema private to authenticated;

create function private.is_member(p_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.org_members where org_id = p_org and user_id = (select auth.uid()));
$$;

create function private.is_owner(p_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.orgs where id = p_org and owner_id = (select auth.uid()));
$$;

-- People who share an org with you, and people asking to join an org you own.
create function private.can_see_profile(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_user = (select auth.uid())
    or exists (
      select 1 from public.org_members mine
      join public.org_members theirs on theirs.org_id = mine.org_id
      where mine.user_id = (select auth.uid()) and theirs.user_id = p_user)
    or exists (
      select 1 from public.join_requests r join public.orgs o on o.id = r.org_id
      where r.user_id = p_user and o.owner_id = (select auth.uid()));
$$;

-- Payment details are for the person themselves and the owners who have to pay them.
create function private.can_pay(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.org_members m join public.orgs o on o.id = m.org_id
    where m.user_id = p_user and o.owner_id = (select auth.uid()));
$$;

-- Receipt files live at <org id>/<uploader id>/<file>.
create function private.is_member_of_folder(p_folder text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.org_members where org_id::text = p_folder and user_id = (select auth.uid()));
$$;

create function private.holding(p_org uuid, p_user uuid) returns bigint
language sql stable security definer set search_path = '' as $$
  select
    coalesce((select sum(amount) from public.advances where org_id = p_org and user_id = p_user), 0)::bigint
    - coalesce((select sum(from_advance) from public.receipts
                where org_id = p_org and user_id = p_user and status = 'approved'), 0)::bigint;
$$;

create function private.totals(
  p_org uuid,
  out budget_set bigint, out raised boolean, out donated bigint, out donors bigint,
  out spent bigint, out held bigint, out balance bigint, out free bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  select coalesce(sum(b.amount), 0), coalesce(bool_or(b.kind = 'raise'), false)
    into budget_set, raised from public.budget_entries b where b.org_id = p_org;
  select coalesce(sum(d.amount), 0), count(*)
    into donated, donors from public.donations d where d.org_id = p_org and d.status = 'received';
  select coalesce(sum(r.amount), 0), -coalesce(sum(r.from_advance), 0)
    into spent, held from public.receipts r where r.org_id = p_org and r.status = 'approved';
  held := held + coalesce((select sum(a.amount) from public.advances a where a.org_id = p_org), 0);
  balance := budget_set + donated - spent;
  free := balance - held;
end $$;

-- Checks the caller owns the org and locks it, so two approvals can't both spend the same money.
create function private.lock_as_owner(p_org uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.orgs where id = p_org and owner_id = auth.uid() for update;
  if not found then raise exception 'Only the owner can do that.' using errcode = '42501'; end if;
end $$;

revoke all on all functions in schema private from public;
grant execute on function
  private.is_member(uuid), private.is_owner(uuid), private.can_see_profile(uuid),
  private.can_pay(uuid), private.is_member_of_folder(text)
to authenticated;

------------------------------------------------------------------------------------------------
-- Row level security
------------------------------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.payment_details enable row level security;
alter table public.orgs enable row level security;
alter table public.org_invites enable row level security;
alter table public.org_members enable row level security;
alter table public.join_requests enable row level security;
alter table public.budget_entries enable row level security;
alter table public.donations enable row level security;
alter table public.advances enable row level security;
alter table public.receipts enable row level security;

revoke all on
  public.profiles, public.payment_details, public.orgs, public.org_invites, public.org_members,
  public.join_requests, public.budget_entries, public.donations, public.advances, public.receipts
from anon, authenticated;

grant select on
  public.profiles, public.payment_details, public.orgs, public.org_invites, public.org_members,
  public.join_requests, public.budget_entries, public.donations, public.advances, public.receipts
to authenticated;
grant insert (id, name), update (id, name) on public.profiles to authenticated;
grant insert (user_id, method, upi_id, account_name, account_number, ifsc, updated_at),
      update (user_id, method, upi_id, account_name, account_number, ifsc, updated_at)
  on public.payment_details to authenticated;

create policy "see people you share an org with" on public.profiles
  for select to authenticated using (private.can_see_profile(id));
create policy "create your own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "edit your own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "see your own, or people you have to pay" on public.payment_details
  for select to authenticated using (user_id = (select auth.uid()) or private.can_pay(user_id));
create policy "add your own payment details" on public.payment_details
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "edit your own payment details" on public.payment_details
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "members see the org" on public.orgs
  for select to authenticated using (private.is_member(id));
create policy "owner sees the invite link" on public.org_invites
  for select to authenticated using (private.is_owner(org_id));
create policy "members see members" on public.org_members
  for select to authenticated using (private.is_member(org_id));
create policy "owner and requester see join requests" on public.join_requests
  for select to authenticated using (user_id = (select auth.uid()) or private.is_owner(org_id));
create policy "members see budget entries" on public.budget_entries
  for select to authenticated using (private.is_member(org_id));
create policy "members see received donations, owner sees all" on public.donations
  for select to authenticated using (
    private.is_owner(org_id) or (status = 'received' and private.is_member(org_id)));
create policy "members see advances" on public.advances
  for select to authenticated using (private.is_member(org_id));
create policy "members see receipts" on public.receipts
  for select to authenticated using (private.is_member(org_id));

------------------------------------------------------------------------------------------------
-- Receipt files
------------------------------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "members upload receipts to their own folder" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'receipts'
    and private.is_member_of_folder((storage.foldername(name))[1])
    and (storage.foldername(name))[2] = (select auth.uid())::text);
create policy "members see receipt files" on storage.objects
  for select to authenticated using (
    bucket_id = 'receipts' and private.is_member_of_folder((storage.foldername(name))[1]));

------------------------------------------------------------------------------------------------
-- Reading
------------------------------------------------------------------------------------------------

-- One org with its totals. Returns nothing if it's invite-only and you're not in it.
create function public.get_org(p_slug text)
returns table (
  id uuid, slug text, name text, visibility public.org_visibility,
  owner_id uuid, owner_name text, owner_takes_upi boolean,
  is_member boolean, is_owner boolean, has_requested boolean, members bigint,
  budget_set bigint, raised boolean, donated bigint, donors bigint,
  spent bigint, held bigint, balance bigint, free bigint)
language sql stable security definer set search_path = '' as $$
  select o.id, o.slug, o.name, o.visibility, o.owner_id, p.name,
    exists (select 1 from public.payment_details d where d.user_id = o.owner_id and d.upi_id is not null),
    private.is_member(o.id), coalesce(o.owner_id = auth.uid(), false),
    exists (select 1 from public.join_requests j where j.org_id = o.id and j.user_id = auth.uid()),
    (select count(*) from public.org_members m where m.org_id = o.id),
    t.budget_set, t.raised, t.donated, t.donors, t.spent, t.held, t.balance, t.free
  from public.orgs o
  join public.profiles p on p.id = o.owner_id
  cross join lateral private.totals(o.id) t
  where o.slug = p_slug and (o.visibility = 'public' or private.is_member(o.id));
$$;

-- Every entry with its running balance, newest first. People outside a public org get the same
-- entries, minus receipts that were sent back and the ids that lead to receipt files.
create function public.get_ledger(p_slug text)
returns table (
  id uuid, kind text, at timestamptz, title text, person text, message text,
  status text, amount bigint, balance bigint, receipt_id uuid)
language sql stable security definer set search_path = '' as $$
  with org as (
    select o.id, o.owner_id, private.is_member(o.id) as member
    from public.orgs o
    where o.slug = p_slug and (o.visibility = 'public' or private.is_member(o.id))
  ),
  entries as (
    select b.id, 'budget_' || b.kind::text as kind, b.created_at as at, null::text as title,
      p.name as person, null::text as message, 'set' as status,
      b.amount::bigint as amount, b.amount::bigint as effect, null::uuid as receipt_id
    from public.budget_entries b join org on org.id = b.org_id join public.profiles p on p.id = b.created_by
    union all
    select d.id, 'donation', d.decided_at, null, d.donor_name, d.message, 'received',
      d.amount::bigint, d.amount::bigint, null
    from public.donations d join org on org.id = d.org_id where d.status = 'received'
    union all
    -- Receipts use up someone's oldest advance first.
    select a.id, 'advance', a.created_at, null, p.name, null,
      case when sum(a.amount) over (partition by a.user_id order by a.created_at, a.id)
             <= sum(a.amount) over (partition by a.user_id) - private.holding(a.org_id, a.user_id)
           then 'used' else 'held' end,
      a.amount::bigint, 0::bigint, null
    from public.advances a join org on org.id = a.org_id join public.profiles p on p.id = a.user_id
    union all
    select r.id, 'receipt', coalesce(r.decided_at, r.submitted_at), r.title, p.name, null,
      case
        when r.status = 'pending' then 'needs_review'
        when r.status = 'sent_back' then 'sent_back'
        when r.owed = 0 then 'from_advance'
        when r.user_id = org.owner_id then 'own'
        when r.paid_at is null then 'to_pay'
        else 'paid_back'
      end,
      r.amount::bigint, case when r.status = 'approved' then -r.amount::bigint else 0::bigint end,
      case when org.member then r.id end
    from public.receipts r join org on org.id = r.org_id join public.profiles p on p.id = r.user_id
    where org.member or r.status <> 'sent_back'
  )
  select e.id, e.kind, e.at, e.title, e.person, e.message, e.status, e.amount,
    case when e.status in ('needs_review', 'sent_back') then null
         else (sum(e.effect) over (order by e.at, e.id))::bigint end,
    e.receipt_id
  from entries e
  order by e.at desc, e.id desc;
$$;

-- Everything the dashboard needs, one row per org you're in.
create function public.my_orgs()
returns table (
  id uuid, slug text, name text, visibility public.org_visibility, is_owner boolean,
  budget bigint, spent bigint, held bigint, balance bigint, free bigint,
  owed_to_me bigint, holding bigint, to_fix bigint, to_review bigint, to_confirm bigint, to_join bigint, i_owe bigint)
language sql stable security definer set search_path = '' as $$
  select o.id, o.slug, o.name, o.visibility, o.owner_id = auth.uid(),
    t.budget_set + t.donated, t.spent, t.held, t.balance, t.free,
    (select coalesce(sum(r.owed), 0)::bigint from public.receipts r
      where r.org_id = o.id and r.user_id = auth.uid() and r.status = 'approved' and r.paid_at is null),
    private.holding(o.id, auth.uid()),
    (select count(*) from public.receipts r
      where r.org_id = o.id and r.user_id = auth.uid() and r.status = 'sent_back'),
    case when o.owner_id = auth.uid() then
      (select count(*) from public.receipts r where r.org_id = o.id and r.status = 'pending') else 0 end,
    case when o.owner_id = auth.uid() then
      (select count(*) from public.donations d where d.org_id = o.id and d.status = 'pending') else 0 end,
    case when o.owner_id = auth.uid() then
      (select count(*) from public.join_requests j where j.org_id = o.id) else 0 end,
    case when o.owner_id = auth.uid() then
      (select coalesce(sum(r.owed), 0)::bigint from public.receipts r
        where r.org_id = o.id and r.status = 'approved' and r.paid_at is null) else 0 end
  from public.org_members m
  join public.orgs o on o.id = m.org_id
  cross join lateral private.totals(o.id) t
  where m.user_id = auth.uid()
  order by o.owner_id = auth.uid() desc, m.joined_at, o.id;
$$;

-- Members with what they were given, used, still hold and are owed.
create function public.get_members(p_org uuid)
returns table (
  user_id uuid, name text, is_owner boolean, given bigint, used bigint, holding bigint, owed bigint,
  approved bigint, in_review bigint)
language sql stable security definer set search_path = '' as $$
  select m.user_id, p.name, o.owner_id = m.user_id,
    a.given, r.used, a.given - r.used, r.owed, r.approved, r.in_review
  from public.org_members m
  join public.orgs o on o.id = m.org_id
  join public.profiles p on p.id = m.user_id
  cross join lateral (
    select coalesce(sum(x.amount), 0)::bigint as given
    from public.advances x where x.org_id = m.org_id and x.user_id = m.user_id) a
  cross join lateral (
    select
      coalesce(sum(x.from_advance) filter (where x.status = 'approved'), 0)::bigint as used,
      coalesce(sum(x.owed) filter (where x.status = 'approved' and x.paid_at is null), 0)::bigint as owed,
      count(*) filter (where x.status = 'approved') as approved,
      count(*) filter (where x.status = 'pending') as in_review
    from public.receipts x where x.org_id = m.org_id and x.user_id = m.user_id) r
  where m.org_id = p_org and private.is_member(p_org)
  order by o.owner_id = m.user_id desc, m.joined_at, m.user_id;
$$;

------------------------------------------------------------------------------------------------
-- Orgs and membership
------------------------------------------------------------------------------------------------

create function public.create_org(p_name text, p_budget bigint, p_visibility public.org_visibility)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(regexp_replace(p_name, '\s+', ' ', 'g'));
  v_base text;
  v_slug text;
  v_org uuid;
begin
  if not exists (select 1 from public.profiles where id = auth.uid()) then
    raise exception 'Add your name first.' using errcode = '42501';
  end if;
  v_base := btrim(left(btrim(regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g'), '-'), 40), '-');
  if char_length(v_base) < 2 then v_base := 'org'; end if;
  v_slug := v_base;
  loop
    begin
      insert into public.orgs (slug, name, visibility, owner_id)
      values (v_slug, v_name, p_visibility, auth.uid()) returning id into v_org;
      exit;
    exception when unique_violation then
      v_slug := v_base || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 5);
    end;
  end loop;
  insert into public.org_members (org_id, user_id) values (v_org, auth.uid());
  insert into public.org_invites (org_id) values (v_org);
  insert into public.budget_entries (org_id, kind, amount, created_by) values (v_org, 'start', p_budget, auth.uid());
  return v_slug;
end $$;

create function public.raise_budget(p_org uuid, p_amount bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.lock_as_owner(p_org);
  insert into public.budget_entries (org_id, kind, amount, created_by) values (p_org, 'raise', p_amount, auth.uid());
end $$;

create function public.set_visibility(p_org uuid, p_visibility public.org_visibility) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.lock_as_owner(p_org);
  update public.orgs set visibility = p_visibility where id = p_org;
end $$;

-- What an invite link is for, shown before you accept it.
create function public.peek_invite(p_token text)
returns table (slug text, name text, owner_name text, members bigint, is_member boolean)
language sql stable security definer set search_path = '' as $$
  select o.slug, o.name, p.name,
    (select count(*) from public.org_members m where m.org_id = o.id), private.is_member(o.id)
  from public.org_invites i
  join public.orgs o on o.id = i.org_id
  join public.profiles p on p.id = o.owner_id
  where i.token = p_token;
$$;

create function public.accept_invite(p_token text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_org uuid; v_slug text;
begin
  select o.id, o.slug into v_org, v_slug
  from public.org_invites i join public.orgs o on o.id = i.org_id where i.token = p_token;
  if v_org is null then raise exception 'This invite link doesn''t work any more.' using errcode = 'P0002'; end if;
  insert into public.org_members (org_id, user_id) values (v_org, auth.uid()) on conflict do nothing;
  delete from public.join_requests where org_id = v_org and user_id = auth.uid();
  return v_slug;
end $$;

create function public.request_to_join(p_slug text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_org uuid;
begin
  select id into v_org from public.orgs where slug = p_slug and visibility = 'public';
  if v_org is null then raise exception 'This org isn''t open to join requests.' using errcode = 'P0002'; end if;
  if private.is_member(v_org) then return; end if;
  insert into public.join_requests (org_id, user_id) values (v_org, auth.uid()) on conflict do nothing;
end $$;

create function public.answer_join_request(p_org uuid, p_user uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.lock_as_owner(p_org);
  delete from public.join_requests where org_id = p_org and user_id = p_user;
  if not found then raise exception 'That request is already answered.' using errcode = 'P0002'; end if;
  if p_accept then
    insert into public.org_members (org_id, user_id) values (p_org, p_user) on conflict do nothing;
  end if;
end $$;

------------------------------------------------------------------------------------------------
-- Money
------------------------------------------------------------------------------------------------

-- Records an advance the owner has already sent. It's set aside from the balance, not taken off it.
create function public.give_advance(p_org uuid, p_user uuid, p_amount bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.lock_as_owner(p_org);
  if p_user = auth.uid() then
    raise exception 'You already hold the budget, so you don''t need an advance.';
  end if;
  if not exists (select 1 from public.org_members where org_id = p_org and user_id = p_user) then
    raise exception 'They''re not in this org.' using errcode = 'P0002';
  end if;
  if p_amount > (select free from private.totals(p_org)) then
    raise exception 'That''s more than is free to spend. Raise the budget first.';
  end if;
  insert into public.advances (org_id, user_id, amount) values (p_org, p_user, p_amount);
end $$;

-- Sends a receipt for approval. Pass p_fix to correct one that was sent back.
create function public.submit_receipt(
  p_org uuid, p_amount bigint, p_title text, p_date date, p_file_path text, p_fix uuid default null)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not private.is_member(p_org) then
    raise exception 'You''re not in this org.' using errcode = '42501';
  end if;
  if p_date > (now() at time zone 'Asia/Kolkata')::date then
    raise exception 'The date on the receipt can''t be in the future.';
  end if;
  if p_file_path is null and p_fix is null then raise exception 'Add your receipt first.'; end if;
  if p_file_path is not null and not (
    starts_with(p_file_path, p_org::text || '/' || auth.uid()::text || '/')
    and exists (select 1 from storage.objects where bucket_id = 'receipts' and name = p_file_path)
  ) then
    raise exception 'The receipt didn''t upload. Try again.';
  end if;

  if p_fix is not null then
    update public.receipts set
      amount = p_amount, title = btrim(p_title), receipt_date = p_date,
      file_path = coalesce(p_file_path, file_path),
      status = 'pending', review_note = null, decided_at = null, submitted_at = now()
    where id = p_fix and org_id = p_org and user_id = auth.uid() and status = 'sent_back'
    returning id into v_id;
    if v_id is null then raise exception 'That receipt isn''t waiting on you.' using errcode = 'P0002'; end if;
    return v_id;
  end if;

  insert into public.receipts (org_id, user_id, amount, title, receipt_date, file_path)
  values (p_org, auth.uid(), p_amount, btrim(p_title), p_date, p_file_path)
  returning id into v_id;
  return v_id;
end $$;

-- Takes the amount off the balance. Whatever advance the person holds is used first; the rest is owed.
create function public.approve_receipt(p_receipt uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  r public.receipts;
  v_from_advance bigint;
  v_owed bigint;
begin
  select * into r from public.receipts where id = p_receipt;
  if r.id is null or not private.is_owner(r.org_id) then
    raise exception 'Only the owner can do that.' using errcode = '42501';
  end if;
  perform private.lock_as_owner(r.org_id);
  select * into r from public.receipts where id = p_receipt for update;
  if r.status <> 'pending' then raise exception 'That receipt is already reviewed.'; end if;

  v_from_advance := least(r.amount, private.holding(r.org_id, r.user_id));
  v_owed := r.amount - v_from_advance;
  if v_owed > (select free from private.totals(r.org_id)) then
    raise exception 'That''s more than is free to spend. Raise the budget first.';
  end if;

  update public.receipts set
    status = 'approved', decided_at = now(), from_advance = v_from_advance, owed = v_owed,
    -- The owner can't owe themselves.
    paid_at = case when r.user_id = auth.uid() and v_owed > 0 then now() end
  where id = p_receipt;
end $$;

create function public.send_back_receipt(p_receipt uuid, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_org uuid;
begin
  if coalesce(btrim(p_note), '') = '' then raise exception 'Add a note so they know what to fix.'; end if;
  select org_id into v_org from public.receipts where id = p_receipt;
  if v_org is null or not private.is_owner(v_org) then
    raise exception 'Only the owner can do that.' using errcode = '42501';
  end if;
  update public.receipts set status = 'sent_back', decided_at = now(), review_note = btrim(p_note)
  where id = p_receipt and status = 'pending';
  if not found then raise exception 'That receipt is already reviewed.'; end if;
end $$;

-- One payment to one person can settle several receipts.
create function public.mark_paid(p_org uuid, p_receipts uuid[], p_reference text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_count int; v_people int;
begin
  perform private.lock_as_owner(p_org);
  with paid as (
    update public.receipts set paid_at = now(), payment_reference = nullif(btrim(p_reference), '')
    where org_id = p_org and id = any (p_receipts) and status = 'approved' and owed > 0 and paid_at is null
    returning user_id
  )
  select count(*), count(distinct user_id) into v_count, v_people from paid;
  if v_count = 0 or v_count <> cardinality(p_receipts) or v_people <> 1 then
    raise exception 'Something changed since you opened this page. Check the amount and try again.';
  end if;
end $$;

-- Open to anyone. Nothing is added to the budget until the owner confirms the money arrived.
-- This is the one place the owner's UPI ID leaves the org, because the donor needs it to pay.
create function public.donate(p_slug text, p_amount bigint, p_name text, p_message text)
returns table (reference text, upi_id text, owner_name text)
language plpgsql security definer set search_path = '' as $$
declare v_org uuid; v_upi text; v_owner text; v_reference text;
begin
  select o.id, d.upi_id, p.name into v_org, v_upi, v_owner
  from public.orgs o
  join public.profiles p on p.id = o.owner_id
  left join public.payment_details d on d.user_id = o.owner_id
  where o.slug = p_slug and o.visibility = 'public';
  if v_org is null then raise exception 'This org isn''t taking donations.' using errcode = 'P0002'; end if;
  if v_upi is null then raise exception 'This org can''t take donations yet.'; end if;
  insert into public.donations (org_id, amount, donor_name, message)
  values (v_org, p_amount, nullif(btrim(p_name), ''), nullif(btrim(p_message), ''))
  returning donations.reference into v_reference;
  return query select v_reference, v_upi, v_owner;
end $$;

create function public.answer_donation(p_donation uuid, p_received boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_org uuid;
begin
  select org_id into v_org from public.donations where id = p_donation;
  if v_org is null or not private.is_owner(v_org) then
    raise exception 'Only the owner can do that.' using errcode = '42501';
  end if;
  perform private.lock_as_owner(v_org);
  update public.donations set
    status = (case when p_received then 'received' else 'dismissed' end)::public.donation_status,
    decided_at = now()
  where id = p_donation and status = 'pending';
  if not found then raise exception 'That donation is already answered.'; end if;
end $$;

------------------------------------------------------------------------------------------------
-- Who can call what
------------------------------------------------------------------------------------------------

revoke all on all functions in schema public from public, anon, authenticated;

grant execute on function
  public.get_org(text), public.get_ledger(text), public.peek_invite(text),
  public.donate(text, bigint, text, text)
to anon, authenticated;

grant execute on function
  public.my_orgs(), public.get_members(uuid),
  public.create_org(text, bigint, public.org_visibility), public.raise_budget(uuid, bigint),
  public.set_visibility(uuid, public.org_visibility),
  public.accept_invite(text), public.request_to_join(text), public.answer_join_request(uuid, uuid, boolean),
  public.give_advance(uuid, uuid, bigint),
  public.submit_receipt(uuid, bigint, text, date, text, uuid),
  public.approve_receipt(uuid), public.send_back_receipt(uuid, text), public.mark_paid(uuid, uuid[], text),
  public.answer_donation(uuid, boolean)
to authenticated;
