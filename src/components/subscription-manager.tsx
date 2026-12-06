"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Check, Clock3, CreditCard, FileUp, LoaderCircle, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers";

type Method = { id: string; label: string; masked_number: string; account_details: string; holder_name: string | null; instructions_uz: string | null; instructions_ru: string | null };
type Subscription = { id: string; plan_code: string; amount_uzs: number; starts_at: string; ends_at: string; status: string; payment_status: string };
type Payment = { id: string; amount_uzs: number; status: string; rejection_reason: string | null; created_at: string };

const som = (value: number) => `${new Intl.NumberFormat("uz-UZ").format(value)} so‘m`;
const date = (value: string) => new Date(value).toLocaleDateString("uz-UZ", { year: "numeric", month: "long", day: "numeric" });

export function SubscriptionManager() {
  const { locale } = useApp();
  const ru = locale === "ru";
  const [methods, setMethods] = useState<Method[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [methodId, setMethodId] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      const response = await fetch("/api/billing", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || (ru ? "Не удалось загрузить подписку." : "Obuna ma’lumotlarini yuklab bo‘lmadi."));
      setMethods(body.methods ?? []);
      setSubscriptions(body.subscriptions ?? []);
      setPayments(body.payments ?? []);
      setMethodId((current) => current || body.methods?.[0]?.id || "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "So‘rov bajarilmadi.");
    } finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);

  const current = useMemo(() => subscriptions.find((item) => item.status === "active" && item.payment_status === "paid" && new Date(item.starts_at).getTime() <= Date.now() && new Date(item.ends_at).getTime() > Date.now()), [subscriptions]);
  const pending = payments.some((item) => item.status === "pending");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true); setError(""); setNotice("");
    if (!receipt) { setError(ru ? "Загрузите чек." : "To‘lov chekini yuklang."); setBusy(false); return; }
    const form = new FormData();
    form.set("paymentMethodId", methodId);
    form.set("receipt", receipt);
    try {
      const response = await fetch("/api/billing", { method: "POST", body: form });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || (ru ? "Платёж не отправлен." : "To‘lov yuborilmadi."));
      setNotice(ru ? `Чек отправлен на проверку. Сумма: ${som(body.payment.amount_uzs)}.` : `Chek tekshiruvga yuborildi. Summa: ${som(body.payment.amount_uzs)}.`);
      setReceipt(null);
      formElement.reset();
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "To‘lov yuborilmadi."); }
    finally { setBusy(false); }
  }

  return <div>
    <div className="grid-2" style={{ marginTop: 18 }}>
      {[{title:ru?"Первый месяц":"Birinchi oy",price:"19 000",note:ru?"сум":"so‘m"},{title:ru?"Последующие месяцы":"Keyingi oylar",price:"29 000",note:ru?"сум":"so‘m"}].map((item) => <div className="panel" key={item.title}>
        <span className="badge gold">{item.title}</span>
        <div className="stat-value" style={{fontSize:"2.1rem",marginTop:15}}>{item.price}<small style={{fontSize:".9rem",color:"var(--muted)"}}> {item.note} / {ru?"мес.":"oy"}</small></div>
        <div className="price-list"><span><Check size={15}/>{ru?"Подписка активируется после проверки чека":"Obuna chek tekshirilgach faollashtiriladi"}</span><span><ShieldCheck size={15}/>{ru?"Сумма определяется сервером":"Summani server belgilaydi"}</span></div>
      </div>)}
    </div>

    {current ? <div className="notice" style={{marginTop:18}}><Check size={18}/><div><strong>{ru?"Подписка активна":"Obuna faol"}</strong><p>{som(current.amount_uzs)} · {ru?"до":"amal qilish muddati"} {date(current.ends_at)}</p></div></div> : <div className="notice" style={{marginTop:18}}><Clock3 size={18}/><div><strong>{ru?"Активной подписки нет":"Faol obuna yo‘q"}</strong><p>{ru?"Загрузите чек для ручной проверки администратором.":"Chekni yuklang — admin qo‘lda tekshiradi."}</p></div></div>}

    <section className="panel" style={{marginTop:18}}><div className="panel-title"><h3>{ru?"История подписок":"Obunalar tarixi"}</h3></div>{subscriptions.length===0?<p className="muted">{ru?"Подписок пока нет.":"Hozircha obuna yo‘q."}</p>:<div className="table-wrap"><table className="data-table"><thead><tr><th>{ru?"Тариф":"Tarif"}</th><th>{ru?"Сумма":"Summa"}</th><th>{ru?"Начало":"Boshlanishi"}</th><th>{ru?"Окончание":"Tugashi"}</th><th>{ru?"Статус":"Holat"}</th></tr></thead><tbody>{subscriptions.map((item)=>{const expired=item.status==="active"&&new Date(item.ends_at).getTime()<=Date.now();const upcoming=item.status==="active"&&new Date(item.starts_at).getTime()>Date.now();return <tr key={item.id}><td>{item.plan_code==="first_month"?(ru?"Первый месяц":"Birinchi oy"):(ru?"Ежемесячная":"Oylik")}</td><td>{som(item.amount_uzs)}</td><td>{date(item.starts_at)}</td><td>{date(item.ends_at)}</td><td><span className="badge">{expired?(ru?"Истекла":"Muddati tugagan"):upcoming?(ru?"Ожидает начала":"Boshlanishini kutmoqda"):item.status==="active"?(ru?"Активна":"Faol"):item.status==="pending"?(ru?"Ожидает оплату":"To‘lov kutilmoqda"):(ru?"Завершена":"Yakunlangan")}</span></td></tr>;})}</tbody></table></div>}</section>

    <section className="panel" style={{marginTop:18}}>
      <div className="panel-title"><div><h3>{ru?"Оплата по реквизитам":"Qo‘lda to‘lov"}</h3><p className="muted">{ru?"Автоматическое списание не подключено.":"Avtomatik Click/Payme to‘lovi ulanmagan."}</p></div><CreditCard size={20}/></div>
      {error && <div className="alert" role="alert">{error}</div>}{notice && <div className="success" role="status">{notice}</div>}
      {loading ? <p className="muted">{ru?"Загрузка…":"Yuklanmoqda…"}</p> : methods.length === 0 ? <div className="empty-state"><CreditCard size={22}/><strong>{ru?"Реквизиты пока не добавлены":"To‘lov rekvizitlari kiritilmagan"}</strong><span>{ru?"Администратор добавит способ оплаты.":"Admin to‘lov usulini qo‘shgach, bu yerda ko‘rinadi."}</span></div> : pending ? <div className="notice"><Clock3 size={18}/><div><strong>{ru?"Платёж проверяется":"To‘lov tekshirilmoqda"}</strong><p>{ru?"Новый чек можно отправить после решения администратора.":"Admin qaroridan keyin yangi chek yuborishingiz mumkin."}</p></div></div> : <form onSubmit={submit}>
        <div className="grid-2">
          <div className="field"><label htmlFor="payment-method">{ru?"Способ оплаты":"To‘lov usuli"}</label><select id="payment-method" value={methodId} onChange={(e)=>setMethodId(e.target.value)} required>{methods.map((method)=><option value={method.id} key={method.id}>{method.label} · {method.masked_number}</option>)}</select></div>
          <div className="field"><label htmlFor="receipt">{ru?"Квитанция":"To‘lov cheki"}</label><input id="receipt" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(e)=>setReceipt(e.target.files?.[0] ?? null)} required/><span className="field-help">{ru?"PDF, JPG, PNG или WebP, до 8 МБ":"PDF, JPG, PNG yoki WebP; 8 MB gacha"}</span></div>
        </div>
        {methods.find((item)=>item.id===methodId)?.account_details && <div className="notice" style={{marginTop:8}}><CreditCard size={17}/><div><strong>{ru?"Реквизиты получателя":"To‘lov rekvizitlari"}</strong><p>{methods.find((item)=>item.id===methodId)?.account_details}</p>{methods.find((item)=>item.id===methodId)?.holder_name && <p>{ru?"Получатель":"Qabul qiluvchi"}: {methods.find((item)=>item.id===methodId)?.holder_name}</p>}</div></div>}
        {((ru?methods.find((item)=>item.id===methodId)?.instructions_ru:methods.find((item)=>item.id===methodId)?.instructions_uz) || methods.find((item)=>item.id===methodId)?.instructions_uz) && <p className="notice" style={{marginTop:8}}>{ru?methods.find((item)=>item.id===methodId)?.instructions_ru:methods.find((item)=>item.id===methodId)?.instructions_uz}</p>}
        <button className="btn btn-primary" type="submit" disabled={busy || !methodId}>{busy?<LoaderCircle size={16} className="spin"/>:<FileUp size={16}/>} {ru?"Отправить чек":"Chekni yuborish"}</button>
      </form>}
    </section>

    <section className="panel" style={{marginTop:18}}><div className="panel-title"><h3>{ru?"История платежей":"To‘lovlar tarixi"}</h3></div>{payments.length===0?<p className="muted">{ru?"Платежей пока нет.":"Hozircha to‘lovlar yo‘q."}</p>:<div className="table-wrap"><table className="data-table"><thead><tr><th>{ru?"Дата":"Sana"}</th><th>{ru?"Сумма":"Summa"}</th><th>{ru?"Статус":"Holat"}</th><th>{ru?"Причина":"Sabab"}</th></tr></thead><tbody>{payments.map((item)=><tr key={item.id}><td>{date(item.created_at)}</td><td>{som(item.amount_uzs)}</td><td><span className={`badge ${item.status==="approved"?"gold":""}`}>{item.status==="approved"?(ru?"Одобрен":"Tasdiqlangan"):item.status==="rejected"?(ru?"Отклонён":"Rad etilgan"):(ru?"На проверке":"Tekshiruvda")}</span></td><td>{item.rejection_reason??"—"}</td></tr>)}</tbody></table></div>}</section>
  </div>;
}
