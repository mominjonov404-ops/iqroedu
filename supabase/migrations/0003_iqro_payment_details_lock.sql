-- Add public-facing recipient transfer details to IQRO payment methods only.
alter table public.iqro_payment_methods add column if not exists account_details text;

-- Serialize submissions for one student, so concurrent requests cannot create duplicate pending payments.
create or replace function public.iqro_create_payment(p_user_id uuid, p_payment_method_id uuid, p_receipt_path text)
returns table(payment_id uuid, subscription_id uuid, amount_uzs integer, plan_code text)
language plpgsql security definer set search_path = '' as $$
declare v_method_active boolean; v_has_paid boolean; v_amount integer; v_plan text; v_start timestamptz; v_subscription_id uuid; v_payment_id uuid;
begin
  if p_user_id is null then raise exception 'user_required'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_user_id::text));
  if p_receipt_path is null or p_receipt_path !~ ('^' || p_user_id::text || '/[A-Za-z0-9-]+\.(pdf|jpg|jpeg|png|webp)$') then raise exception 'invalid_receipt_path'; end if;
  select m.is_active into v_method_active from public.iqro_payment_methods m where m.id = p_payment_method_id;
  if coalesce(v_method_active, false) is not true then raise exception 'payment_method_unavailable'; end if;
  if exists (select 1 from public.iqro_payments p where p.user_id = p_user_id and p.status = 'pending') then raise exception 'payment_already_pending'; end if;
  select exists (select 1 from public.iqro_subscriptions s where s.user_id = p_user_id and s.payment_status = 'paid') into v_has_paid;
  v_amount := case when v_has_paid then 29000 else 19000 end;
  v_plan := case when v_has_paid then 'monthly' else 'first_month' end;
  select greatest(now(), coalesce(max(s.ends_at) filter (where s.status = 'active' and s.ends_at > now()), now())) into v_start from public.iqro_subscriptions s where s.user_id = p_user_id;
  insert into public.iqro_subscriptions(user_id, plan_code, amount_uzs, starts_at, ends_at, status, payment_status) values (p_user_id, v_plan, v_amount, v_start, v_start + interval '1 month', 'pending', 'pending') returning id into v_subscription_id;
  insert into public.iqro_payments(user_id, subscription_id, payment_method_id, amount_uzs, receipt_path, status) values (p_user_id, v_subscription_id, p_payment_method_id, v_amount, p_receipt_path, 'pending') returning id into v_payment_id;
  return query select v_payment_id, v_subscription_id, v_amount, v_plan;
end;
$$;
