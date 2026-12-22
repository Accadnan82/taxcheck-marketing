-- New private mailing list. No references to taxpayer, account or CRM data.
create schema tax_watch;
revoke all on schema tax_watch from public, anon, authenticated;
create table tax_watch.config (id boolean primary key check (id), fingerprint text not null);
create table tax_watch.members (
 id uuid primary key default gen_random_uuid(), email text unique not null,
 lang text not null check (lang in ('ar','en')), requested timestamptz not null default now(),
 confirmed timestamptz, request_hash text, ip_hash text
);
create table tax_watch.delivery (
 member uuid references tax_watch.members on delete cascade, bulletin text,
 claimed timestamptz not null default now(), accepted timestamptz, primary key(member,bulletin)
);
revoke all on all tables in schema tax_watch from public,anon,authenticated;
alter table tax_watch.config enable row level security;
alter table tax_watch.members enable row level security;
alter table tax_watch.delivery enable row level security;

create function public.tax_watch_dispatch(credential text, operation text, details jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  person uuid;
  issue text := details->>'issue';
  address text := details->>'email';
  digest text := details->>'token';
  source_hash text := details->>'source';
  item jsonb;
begin
  if not exists (select 1 from tax_watch.config where fingerprint=encode(sha256(convert_to(credential,'UTF8')),'hex'))
    then raise exception 'access denied' using errcode='42501'; end if;
  if operation='health' then return 'true'::jsonb; end if;
  if operation='request' then
    perform pg_advisory_xact_lock(562026256);
    if address is null or length(address)>254 or digest is null or source_hash is null then raise exception 'invalid'; end if;
    if (select count(*) from tax_watch.members where requested>now()-interval '1 hour' and ip_hash=source_hash)>=4
      or (select count(*) from tax_watch.members where requested>now()-interval '24 hours')>=35
      then return '"limited"'::jsonb; end if;
    insert into tax_watch.members as m(email,lang,request_hash,ip_hash)
      values(address,details->>'lang',digest,source_hash)
      on conflict (email) do update set request_hash=excluded.request_hash, requested=now(),
        lang=excluded.lang,ip_hash=excluded.ip_hash
      where m.confirmed is null and m.requested<now()-interval '1 hour'
      returning id into person;
    return to_jsonb(case when person is null then 'skip' else 'send' end);
  elsif operation='failed' then
    delete from tax_watch.members where request_hash=digest and confirmed is null;
    return 'true'::jsonb;
  elsif operation='confirm' then
    update tax_watch.members set confirmed=now(),request_hash=null,ip_hash=null
      where request_hash=digest and confirmed is null and requested>now()-interval '24 hours';
    return to_jsonb(found);
  elsif operation='stop' then
    delete from tax_watch.members where id=(details->>'id')::uuid;
    return 'true'::jsonb;
  elsif operation='claim' and length(issue)>0 then
    delete from tax_watch.members where confirmed is null and requested<now()-interval '24 hours';
    select m.id,jsonb_build_object('id',m.id,'email',m.email,'lang',m.lang) into person,item
    from tax_watch.members m where m.confirmed is not null and not exists
      (select 1 from tax_watch.delivery d where d.member=m.id and d.bulletin=issue)
    order by m.confirmed limit 1 for update of m skip locked;
    if person is null then return 'null'::jsonb; end if;
    insert into tax_watch.delivery(member,bulletin) values(person,issue);
    return item;
  elsif operation='accepted' then
    update tax_watch.delivery set accepted=now() where member=(details->>'id')::uuid and bulletin=issue;
    return to_jsonb(found);
  end if;
  raise exception 'unsupported';
end;
$$;
revoke all on function public.tax_watch_dispatch(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.tax_watch_dispatch(text,text,jsonb) to anon;
