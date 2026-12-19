-- Mantener el precio aunque Tropical no tenga una imagen disponible.
alter table public.divas_gifts alter column png drop not null;
alter table public.divas_gifts add column has_image boolean generated always as (png is not null) stored;
