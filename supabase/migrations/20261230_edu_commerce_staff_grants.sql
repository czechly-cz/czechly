-- Staff write privileges for the EDU catalogue.
-- RLS policies in 20261230_edu_commerce_access.sql still restrict these
-- mutations to users with an existing admin/editor role.
begin;
grant insert, update, delete on public.edu_publications,
  public.edu_assets, public.edu_products, public.edu_bundle_items
  to authenticated;
commit;
