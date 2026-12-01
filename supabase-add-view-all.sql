-- ============================================================
-- Sunshine PI Desk — everyone can VIEW any PI
-- Run ONCE in Supabase (SQL Editor -> New query -> paste -> Run). Safe to re-run.
-- Adds get_pi(): lets any signed-in person open one PI read-only (the View button in the Log).
-- Editing, cancelling and deleting are unchanged: still only the PI's creator or an admin
-- (enforced by the existing row-level-security policies). Cancel reasons stay private.
-- ============================================================
create or replace function public.get_pi(p_id uuid)
returns setof public.pis
language sql
stable
security definer
set search_path = public
as $$
  select * from public.pis where id = p_id and auth.uid() is not null;
$$;
revoke all on function public.get_pi(uuid) from public;
grant execute on function public.get_pi(uuid) to authenticated;
