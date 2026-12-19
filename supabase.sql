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
alter table public.studio_items add constraint member_academic_fields check (
 kind <> 'members' or coalesce((
  jsonb_typeof(payload->'npm')='string' and payload->>'npm' ~ '^[A-Za-z0-9.-]{4,25}$'
  and jsonb_typeof(payload->'study')='string'
  and length(btrim(payload->>'study')) between 1 and 100
  and payload->>'study' ~ '[^[:space:]]' and payload->>'study' !~ '[<>[:cntrl:]]'
 ),false)
);
-- Only this projection may be listed without a studio role. No IDs or raw payloads.
create function studio_private.directory_2026() returns table(name text,job text,division text,study text)
language sql stable security definer set search_path='' as $$
 select btrim(i.payload->>'name'), btrim(i.payload->>'job'), btrim(i.payload->>'division'),
  case when i.payload->'shareStudy'='true'::jsonb then btrim(i.payload->>'study') end
 from public.studio_items i
 where i.kind='members' and i.payload->>'period'='2026' and i.payload->'published'='true'::jsonb
 and jsonb_typeof(i.payload->'name')='string' and btrim(i.payload->>'name')<>''
 and coalesce(jsonb_typeof(i.payload->'job'),'string')='string'
 and coalesce(jsonb_typeof(i.payload->'division'),'string')='string'
 order by 1,2,3;
$$;
create function public.studio_directory() returns table(name text,job text,division text,study text)
language sql stable security invoker set search_path='' as $$
 select * from studio_private.directory_2026();
$$;
revoke execute on function studio_private.directory_2026(), public.studio_directory() from public,anon,authenticated;
grant execute on function studio_private.directory_2026(), public.studio_directory() to anon,authenticated;
create function studio_private.profiles_2026() returns table(name text,job text,division text,study text,portrait text)
language sql stable security definer set search_path='' as $$
 select btrim(i.payload->>'name'), btrim(i.payload->>'job'), btrim(i.payload->>'division'),
  case when i.payload->'shareStudy'='true'::jsonb then btrim(i.payload->>'study') end,
  case when i.payload->'sharePortrait'='true'::jsonb
   and length(i.payload->>'portrait') between 80 and 150000
   and i.payload->>'portrait' ~ '^data:image/jpeg;base64,/9j/[a-zA-Z0-9+/=]+$'
  then i.payload->>'portrait' end
 from public.studio_items i
 where i.kind='members' and i.payload->'review' is distinct from 'true'::jsonb and i.payload->>'period'='2026' and i.payload->'published'='true'::jsonb
 and jsonb_typeof(i.payload->'name')='string' and btrim(i.payload->>'name')<>''
 and coalesce(jsonb_typeof(i.payload->'job'),'string')='string'
 and coalesce(jsonb_typeof(i.payload->'division'),'string')='string'
 order by 1,2,3;
$$;
create function public.studio_profiles() returns table(name text,job text,division text,study text,portrait text)
language sql stable security invoker set search_path='' as $$
 select * from studio_private.profiles_2026();
$$;
revoke execute on function studio_private.profiles_2026(), public.studio_profiles() from public,anon,authenticated;
grant execute on function studio_private.profiles_2026(), public.studio_profiles() to anon,authenticated;
-- One revocable invitation for the current committee. No direct table access.
create table studio_private.id_intake (
 singleton boolean primary key default true check(singleton),
 invite uuid not null default gen_random_uuid(),
 active boolean not null default true,
 received int not null default 0 check(received between 0 and 50)
);
alter table studio_private.id_intake enable row level security;
revoke all on studio_private.id_intake from public,anon,authenticated;
create policy block_clients on studio_private.id_intake for all to anon,authenticated using(false) with check(false);
insert into studio_private.id_intake default values;

create function studio_private.form_control(action text) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.studio_roles where user_id=auth.uid() and role in ('owner','admin')) then
  raise insufficient_privilege;
 end if;
 if action='replace' then
  update studio_private.id_intake set invite=gen_random_uuid(),active=true,received=0 where singleton;
 elsif action in ('open','close') then
  update studio_private.id_intake set active=(action='open') where singleton;
 elsif action is distinct from 'status' then
  raise invalid_parameter_value;
 end if;
 return (select jsonb_build_object('invite',invite,'active',active,'received',received,'capacity',50)
         from studio_private.id_intake where singleton);
end;
$$;
create function public.studio_form_control(action text) returns jsonb
language sql security invoker set search_path='' as $$
 select studio_private.form_control(action);
$$;
revoke execute on function studio_private.form_control(text),public.studio_form_control(text) from public,anon,authenticated;
grant execute on function studio_private.form_control(text),public.studio_form_control(text) to authenticated;

-- A single transaction keeps the photo and the record together. No storage grants to guests.
create function studio_private.intake(code uuid,entry jsonb) returns text
language plpgsql security definer set search_path='' as $$
declare
 form studio_private.id_intake%rowtype;
 full_name text:=btrim(entry->>'name');
 position_name text:=btrim(entry->>'job');
 team text:=btrim(entry->>'division');
 npm text:=btrim(coalesce(entry->>'npm',''));
 study text:=btrim(coalesce(entry->>'study',''));
 request_id text:=entry->>'requestId';
 photo text:=entry->>'photo';
 binary_photo bytea;
 pos integer:=2;
 marker int;
 frame_ok boolean:=false;
begin
 if entry is null then
  select * into form from studio_private.id_intake where invite=code;
 else
  select * into form from studio_private.id_intake where invite=code for update;
 end if;
 if not found or not form.active then return 'closed'; end if;
 if entry is not null and request_id is not null and exists(
   select 1 from public.studio_items where kind='members' and payload->>'requestId'=request_id
 ) then return 'saved'; end if;
 if form.received>=50 then return 'full'; end if;
 if entry is null then return 'open'; end if;
 if coalesce(entry->'consent','false'::jsonb)<>'true'::jsonb or request_id is null
   or request_id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
   or coalesce(length(full_name),0) not between 1 and 100
   or coalesce(length(position_name),0) not between 1 and 80
   or coalesce(length(team),0) not between 1 and 80
   or jsonb_typeof(entry->'npm') is distinct from 'string'
   or jsonb_typeof(entry->'study') is distinct from 'string'
   or npm !~ '^[A-Za-z0-9.-]{4,25}$' or length(study) not between 1 and 100 or study !~ '[^[:space:]]'
   or (full_name||position_name||team||study) ~ '[<>[:cntrl:]]'
   or photo is null or length(photo) not between 300 and 410000
   or left(photo,23)<>'data:image/jpeg;base64,' then return 'invalid'; end if;
 begin
  binary_photo:=decode(substr(photo,24),'base64');
 exception when data_exception then return 'invalid'; end;
 if substring(binary_photo from 1 for 2)<>decode('ffd8','hex')
    or substring(binary_photo from length(binary_photo)-1 for 2)<>decode('ffd9','hex') then return 'invalid'; end if;
 -- Check JPEG segment lengths and the fixed 900 × 1200 portrait dimensions.
 for k in 1..64 loop
  if pos+10>=length(binary_photo) or get_byte(binary_photo,pos)<>255 then return 'invalid';end if;
  marker:=get_byte(binary_photo,pos+1);
  if marker in (192,193,194) then
   frame_ok:=substring(binary_photo from pos+6 for 4)=decode('04b00384','hex');
   exit;
  end if;
  if marker=218 then exit;end if;
  pos:=pos+2+get_byte(binary_photo,pos+2)*256+get_byte(binary_photo,pos+3);
 end loop;
 if not frame_ok then return 'invalid';end if;
 if exists(select 1 from public.studio_items i where kind='members' and
   lower(btrim(i.payload->>'name'))=lower(full_name) and
   ((npm<>'' and lower(i.payload->>'npm')=lower(npm)) or
    (lower(i.payload->>'job')=lower(position_name) and lower(i.payload->>'division')=lower(team))))
 then return 'duplicate'; end if;
 insert into public.studio_items(id,kind,payload,edited_by)
 values(gen_random_uuid(),'members',jsonb_build_object(
   'name',full_name,'job',position_name,'division',team,'npm',npm,'study',study,
   'photo','data:image/jpeg;base64,'||replace(encode(binary_photo,'base64'),chr(10),''),
   'period','2026','published',false,'review',true,'requestId',request_id,
   'portraitConsent',coalesce(entry->'portraitConsent'='true'::jsonb,false),
   'submittedAt',now(),'updated',floor(extract(epoch from now())*1000)),null);
 update studio_private.id_intake set received=received+1 where singleton;
 return 'saved';
end;
$$;
create function public.studio_intake(code uuid,entry jsonb) returns text
language sql security invoker set search_path='' as $$
 select studio_private.intake(code,entry);
$$;
revoke execute on function studio_private.intake(uuid,jsonb),public.studio_intake(uuid,jsonb) from public,anon,authenticated;
grant execute on function studio_private.intake(uuid,jsonb),public.studio_intake(uuid,jsonb) to anon,authenticated;
commit;
