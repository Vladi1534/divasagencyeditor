-- Instalación de medios de portada sobre el panel 15. La fila conserva la revisión,
-- el control de acceso de la agencia y los tres videos que ya pudieran existir.
alter table public.divas_landing
  add column cover_photo text check(cover_photo ~ '^portada/[a-f0-9-]{36}\.(webp|jpg)$'),
  add column cover_x smallint not null default 50 check(cover_x between 0 and 100),
  add column cover_y smallint not null default 25 check(cover_y between 0 and 100),
  add column cover_zoom smallint not null default 100 check(cover_zoom between 100 and 250),
  add column mobile_x smallint not null default 50 check(mobile_x between 0 and 100),
  add column mobile_y smallint not null default 25 check(mobile_y between 0 and 100),
  add column mobile_zoom smallint not null default 100 check(mobile_zoom between 100 and 250),
  add column buzzcast_tiktok text default '7720985989241474325' check(buzzcast_tiktok ~ '^[0-9]{18,20}$'),
  add column salsa_tiktok text default '7711179559965576469' check(salsa_tiktok ~ '^[0-9]{18,20}$'),
  add column cafe_tiktok text default '7705621863287901446' check(cafe_tiktok ~ '^[0-9]{18,20}$');
grant update (cover_photo,cover_x,cover_y,cover_zoom,mobile_x,mobile_y,mobile_zoom,
  buzzcast_tiktok,salsa_tiktok,cafe_tiktok) on public.divas_landing to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values ('divas-covers','divas-covers',false,4194304,array['image/jpeg','image/webp']);
create policy cover_upload on storage.objects for insert to authenticated with check(
  bucket_id='divas-covers' and (select divas_private.manages_agency()) and
  name ~ '^portada/[a-f0-9-]{36}\.(webp|jpg)$');
create policy cover_manage_read on storage.objects for select to authenticated using(
  bucket_id='divas-covers' and (select divas_private.manages_agency()));
create policy cover_published on storage.objects for select to anon,authenticated using(
  bucket_id='divas-covers' and name=(select cover_photo from public.divas_landing where singleton));
create policy cover_delete_unpublished on storage.objects for delete to authenticated using(
  bucket_id='divas-covers' and (select divas_private.manages_agency()) and
  name is distinct from (select cover_photo from public.divas_landing where singleton));

create function divas_private.check_cover_photo() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if new.cover_photo is not null and new.cover_photo is distinct from old.cover_photo and
     not exists(select 1 from storage.objects o where o.bucket_id='divas-covers' and o.name=new.cover_photo) then
    raise exception 'La foto no terminó de subirse. Vuelve a elegirla antes de publicar.';
  end if;
  return new;
end;
$$;
revoke all on function divas_private.check_cover_photo() from public,anon,authenticated;
create trigger validate_cover before update of cover_photo on public.divas_landing
  for each row execute function divas_private.check_cover_photo();
