create or replace function public.iqro_admin_summary()
returns table(
  total_users bigint,
  new_users_24h bigint,
  active_subscriptions bigint,
  pending_payments bigint,
  approved_payment_total_uzs numeric,
  ai_requests_24h bigint,
  estimated_ai_cost_24h numeric,
  ai_errors_24h bigint
)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*) from public.iqro_profiles),
    (select count(*) from public.iqro_profiles p where p.created_at >= now() - interval '24 hours'),
    (select count(*) from public.iqro_subscriptions s where s.status = 'active' and s.payment_status = 'paid' and s.starts_at <= now() and s.ends_at > now()),
    (select count(*) from public.iqro_payments p where p.status = 'pending'),
    (select coalesce(sum(p.amount_uzs), 0)::numeric from public.iqro_payments p where p.status = 'approved'),
    (select count(*) from public.iqro_ai_usage_logs u where u.created_at >= now() - interval '24 hours'),
    (select coalesce(sum(u.estimated_cost), 0)::numeric from public.iqro_ai_usage_logs u where u.created_at >= now() - interval '24 hours'),
    (select count(*) from public.iqro_ai_usage_logs u where u.created_at >= now() - interval '24 hours' and u.status = 'error');
$$;
revoke all on function public.iqro_admin_summary() from public, anon, authenticated;
grant execute on function public.iqro_admin_summary() to service_role;
