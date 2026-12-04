-- 5 Dec 2026: the Google Ads service-account key is too big for Netlify's 4 KB function-environment
-- limit (the deploy failed uploading every function), so it is stored in Supabase Vault as
-- 'gads_service_account' and read by netlify/functions/gads-conversions.js through this RPC.
create or replace function public.get_gads_service_account()
returns text
language sql
security definer
set search_path = ''
as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'gads_service_account' limit 1;
$$;
revoke all on function public.get_gads_service_account() from public, anon, authenticated;
grant execute on function public.get_gads_service_account() to service_role;
