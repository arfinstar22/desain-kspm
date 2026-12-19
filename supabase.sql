-- Apply once in a dedicated empty Supabase project.
begin;
create schema studio_private;
revoke all on schema studio_private from public, anon, authenticated;
create table studio_private.allowed_emails(
 email text primary key check(email=lower(trim(email))),
 role text not null check(role in ('member','admin','owner'))
);
alter table studio_private.allowed_emails enable row level security;
create policy deny_client_access on studio_private.allowed_emails for all to anon,authenticated using (false) with check (false);
revoke all on studio_private.allowed_emails from public,anon,authenticated;
create table public.studio_roles(
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check(role in ('member','admin','owner'))
);
create table public.studio_items(
 id uuid primary key, kind text not null check(kind in ('events','members','assets','projects','templates')),
 payload jsonb not null, edited_by uuid default auth.uid()
);
create table public.studio_issued(
 token uuid primary key default gen_random_uuid(), number text unique not null,
 recipient text not null, participation text not null, event text not null, held_on date not null,
 issued_by uuid default auth.uid(), revoked boolean default false, created_at timestamptz default now()
);
alter table public.studio_roles enable row level security;
alter table public.studio_items enable row level security;
alter table public.studio_issued enable row level security;
revoke all on public.studio_roles,public.studio_items,public.studio_issued from anon,authenticated;
grant select on public.studio_roles to authenticated;
grant select,insert,update,delete on public.studio_items to authenticated;
grant select on public.studio_issued to authenticated;
grant insert(number,recipient,participation,event,held_on),update(revoked) on public.studio_issued to authenticated;
create policy own_role on public.studio_roles for select to authenticated using(user_id=(select auth.uid()));
create policy read_items on public.studio_items for select to authenticated using(
 exists(select 1 from public.studio_roles where role in ('owner','admin')));
create policy create_items on public.studio_items for insert to authenticated with check(exists(select 1 from public.studio_roles where role in ('admin','owner')));
create policy modify_items on public.studio_items for update to authenticated using(exists(select 1 from public.studio_roles where role in ('admin','owner')))
 with check(exists(select 1 from public.studio_roles where role in ('admin','owner')));
create policy delete_items on public.studio_items for delete to authenticated using(exists(select 1 from public.studio_roles where role in ('admin','owner')));
create policy issue on public.studio_issued for all to authenticated
 using(exists(select 1 from public.studio_roles where role in ('admin','owner')))
 with check(exists(select 1 from public.studio_roles where role in ('admin','owner')));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('studio-private','studio-private',false,5242880,array['image/webp']);
create policy studio_read on storage.objects for select to authenticated using(
 bucket_id='studio-private' and exists(select 1 from public.studio_roles where role in ('admin','owner')));
create policy studio_write on storage.objects for insert to authenticated with check(
 bucket_id='studio-private' and exists(select 1 from public.studio_roles where role in ('admin','owner')));
create policy studio_admin_remove on storage.objects for delete to authenticated using(
 bucket_id='studio-private' and exists(select 1 from public.studio_roles where role in ('admin','owner'))
 and not exists(select 1 from public.studio_items i where storage.objects.name in
 (i.payload#>>'{paths,photo}',i.payload#>>'{paths,src}',i.payload#>>'{paths,extra}',i.payload#>>'{paths,bg}')));
create function public.studio_save(item_id uuid,item_kind text,item_payload jsonb)
returns void language sql security invoker set search_path='' as $$
 insert into public.studio_items(id,kind,payload) values(item_id,item_kind,item_payload)
 on conflict(id) do update set payload=excluded.payload,edited_by=auth.uid() where public.studio_items.kind=excluded.kind;
$$;
create function studio_private.lookup_certificate(code uuid) returns table(number text,recipient text,participation text,event text,held_on date,revoked boolean)
language sql stable security definer set search_path='' as $$
 select c.number,c.recipient,c.participation,c.event,c.held_on,c.revoked from public.studio_issued c where c.token=code;
$$;
-- Certificate reads require an exact match against a random token.
grant usage on schema studio_private to anon,authenticated;
revoke execute on function studio_private.lookup_certificate(uuid) from public,anon,authenticated;
grant execute on function studio_private.lookup_certificate(uuid) to anon,authenticated;
create function public.studio_check(code uuid) returns table(number text,recipient text,participation text,event text,held_on date,revoked boolean)
language sql stable security invoker set search_path='' as $$
 select * from studio_private.lookup_certificate(code);
$$;
revoke execute on function public.studio_check(uuid),public.studio_save(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.studio_check(uuid) to anon,authenticated;
grant execute on function public.studio_save(uuid,text,jsonb) to authenticated;
-- Only an approved, verified email can acquire a role. Never trust user metadata.
create function studio_private.authorize_email() returns trigger
language plpgsql security definer set search_path='' as $$
declare approved_role text;
begin
 if tg_op='UPDATE' and lower(old.email) is distinct from lower(new.email) then
   raise exception 'Akun organisasi tidak dapat berganti alamat email';
 end if;
 select a.role into approved_role from studio_private.allowed_emails a where a.email=lower(new.email);
 if approved_role is null then raise exception 'Akun belum diundang'; end if;
 if new.email_confirmed_at is not null and (tg_op='INSERT' or old.email_confirmed_at is null) then
   insert into public.studio_roles(user_id,role) values(new.id,approved_role) on conflict do nothing;
 elsif new.email_confirmed_at is null then
   delete from public.studio_roles where user_id=new.id;
 end if;
 return new;
end;
$$;
revoke execute on function studio_private.authorize_email() from public,anon,authenticated;
create trigger studio_approved_accounts after insert or update of email,email_confirmed_at on auth.users
for each row execute function studio_private.authorize_email();
-- Only this projection may be listed without a studio role. No IDs or raw payloads.
create function studio_private.directory_2026() returns table(name text,job text,division text)
language sql stable security definer set search_path='' as $$
 select btrim(i.payload->>'name'), btrim(i.payload->>'job'), btrim(i.payload->>'division')
 from public.studio_items i
 where i.kind='members' and i.payload->>'period'='2026' and i.payload->'published'='true'::jsonb
 and jsonb_typeof(i.payload->'name')='string' and btrim(i.payload->>'name')<>''
 and coalesce(jsonb_typeof(i.payload->'job'),'string')='string'
 and coalesce(jsonb_typeof(i.payload->'division'),'string')='string'
 order by 1,2,3;
$$;
create function public.studio_directory() returns table(name text,job text,division text)
language sql stable security invoker set search_path='' as $$
 select * from studio_private.directory_2026();
$$;
revoke execute on function studio_private.directory_2026(), public.studio_directory() from public,anon,authenticated;
grant execute on function studio_private.directory_2026(), public.studio_directory() to anon,authenticated;
commit;
