-- IQRO billing and server-side essay quota primitives.
-- Every object is IQRO-prefixed or isolated to the IQRO-specific Storage bucket.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('iqro-payment-receipts', 'iqro-payment-receipts', false, 8388608, array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.iqro_create_payment(
  p_user_id uuid,
  p_payment_method_id uuid,
  p_receipt_path text
)
returns table(payment_id uuid, subscription_id uuid, amount_uzs integer, plan_code text)
language plpgsql security definer set search_path = '' as $$
declare
  v_method_active boolean;
  v_has_paid boolean;
  v_amount integer;
  v_plan text;
  v_start timestamptz;
  v_subscription_id uuid;
  v_payment_id uuid;
begin
  if p_receipt_path is null or p_receipt_path !~ ('^' || p_user_id::text || '/[A-Za-z0-9-]+\.(pdf|jpg|jpeg|png|webp)$') then
    raise exception 'invalid_receipt_path';
  end if;

  select m.is_active into v_method_active
  from public.iqro_payment_methods m where m.id = p_payment_method_id;
  if coalesce(v_method_active, false) is not true then raise exception 'payment_method_unavailable'; end if;

  if exists (
    select 1 from public.iqro_payments p
    where p.user_id = p_user_id and p.status = 'pending'
  ) then raise exception 'payment_already_pending'; end if;

  select exists (
    select 1 from public.iqro_subscriptions s
    where s.user_id = p_user_id and s.payment_status = 'paid'
  ) into v_has_paid;
  v_amount := case when v_has_paid then 29000 else 19000 end;
  v_plan := case when v_has_paid then 'monthly' else 'first_month' end;

  select greatest(now(), coalesce(max(s.ends_at) filter (where s.status = 'active' and s.ends_at > now()), now()))
  into v_start from public.iqro_subscriptions s where s.user_id = p_user_id;

  insert into public.iqro_subscriptions(user_id, plan_code, amount_uzs, starts_at, ends_at, status, payment_status)
  values (p_user_id, v_plan, v_amount, v_start, v_start + interval '1 month', 'pending', 'pending')
  returning id into v_subscription_id;

  insert into public.iqro_payments(user_id, subscription_id, payment_method_id, amount_uzs, receipt_path, status)
  values (p_user_id, v_subscription_id, p_payment_method_id, v_amount, p_receipt_path, 'pending')
  returning id into v_payment_id;

  return query select v_payment_id, v_subscription_id, v_amount, v_plan;
end;
$$;

create or replace function public.iqro_review_payment(
  p_payment_id uuid,
  p_admin_id uuid,
  p_decision text,
  p_reason text default null
)
returns table(payment_id uuid, subscription_id uuid, status text)
language plpgsql security definer set search_path = '' as $$
declare
  v_payment public.iqro_payments%rowtype;
  v_admin_email text;
begin
  if p_decision not in ('approved','rejected') then raise exception 'invalid_decision'; end if;
  if p_decision = 'rejected' and length(trim(coalesce(p_reason,''))) = 0 then raise exception 'rejection_reason_required'; end if;
  select lower(u.email) into v_admin_email from auth.users u where u.id = p_admin_id;
  if v_admin_email is distinct from 'mominjonov404@gmail.com' then raise exception 'admin_required'; end if;

  select * into v_payment from public.iqro_payments p where p.id = p_payment_id for update;
  if not found then raise exception 'payment_not_found'; end if;
  if v_payment.status <> 'pending' then raise exception 'payment_already_reviewed'; end if;
  if v_payment.subscription_id is null then raise exception 'subscription_missing'; end if;

  if p_decision = 'approved' then
    update public.iqro_payments p set status = 'approved', rejection_reason = null, reviewed_by = p_admin_id, reviewed_at = now()
    where p.id = p_payment_id;
    update public.iqro_subscriptions s set status = 'active', payment_status = 'paid'
    where s.id = v_payment.subscription_id and s.user_id = v_payment.user_id and s.amount_uzs = v_payment.amount_uzs and s.status = 'pending';
    if not found then raise exception 'subscription_mismatch'; end if;
  else
    update public.iqro_payments p set status = 'rejected', rejection_reason = left(trim(p_reason), 500), reviewed_by = p_admin_id, reviewed_at = now()
    where p.id = p_payment_id;
    update public.iqro_subscriptions s set status = 'cancelled', payment_status = 'rejected'
    where s.id = v_payment.subscription_id and s.user_id = v_payment.user_id and s.status = 'pending';
    if not found then raise exception 'subscription_mismatch'; end if;
  end if;

  insert into public.iqro_audit_logs(actor_id, action, entity_type, entity_id, metadata)
  values (p_admin_id, 'payment_' || p_decision, 'payment', p_payment_id::text,
          jsonb_build_object('subscription_id', v_payment.subscription_id, 'amount_uzs', v_payment.amount_uzs, 'reason', case when p_decision = 'rejected' then left(trim(p_reason),500) else null end));

  return query select p_payment_id, v_payment.subscription_id, p_decision;
end;
$$;

create or replace function public.iqro_begin_essay(p_user_id uuid, p_text text)
returns table(submission_id uuid, allowed boolean, reason text)
language plpgsql security definer set search_path = '' as $$
declare
  v_subscription boolean;
  v_used integer;
  v_id uuid;
begin
  if p_user_id is null then raise exception 'user_required'; end if;
  if p_text is null or length(trim(p_text)) < 20 or length(p_text) > 30000 then raise exception 'invalid_essay_length'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_user_id::text));

  select exists(
    select 1 from public.iqro_subscriptions s
    where s.user_id = p_user_id and s.status = 'active' and s.payment_status = 'paid' and s.ends_at > now()
  ) into v_subscription;

  if not v_subscription then
    select count(*)::integer into v_used from public.iqro_essay_submissions e
    where e.user_id = p_user_id and (e.status = 'completed' or (e.status = 'pending' and e.created_at > now() - interval '15 minutes'));
    if v_used >= 2 then return query select null::uuid, false, 'free_limit'; return; end if;
  end if;

  insert into public.iqro_essay_submissions(user_id, text_content, status)
  values (p_user_id, p_text, 'pending') returning id into v_id;
  return query select v_id, true, null::text;
end;
$$;

revoke all on function public.iqro_create_payment(uuid,uuid,text) from public, anon, authenticated;
revoke all on function public.iqro_review_payment(uuid,uuid,text,text) from public, anon, authenticated;
revoke all on function public.iqro_begin_essay(uuid,text) from public, anon, authenticated;
grant execute on function public.iqro_create_payment(uuid,uuid,text) to service_role;
grant execute on function public.iqro_review_payment(uuid,uuid,text,text) to service_role;
grant execute on function public.iqro_begin_essay(uuid,text) to service_role;
