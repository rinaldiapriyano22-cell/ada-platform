-- ADA: extend product demos with platform metadata and screenshot preview.
-- Existing records are preserved and default to Web Application.
alter table public.product_demos
  add column if not exists platform_type text not null default 'web',
  add column if not exists preview_image_url text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'product_demos_platform_type_check'
      and conrelid = 'public.product_demos'::regclass
  ) then
    alter table public.product_demos
      add constraint product_demos_platform_type_check
      check (platform_type in ('web', 'desktop', 'mobile_web', 'android'));
  end if;
end $$;
