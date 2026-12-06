"use client";

import { FormEvent, useState } from "react";
import { Check, CreditCard, ExternalLink, LoaderCircle, Pencil, Plus, X } from "lucide-react";

type Method = { id: string; label: string; masked_number: string; account_details: string; holder_name: string | null; instructions_uz: string | null; instructions_ru: string | null; is_active: boolean; created_at: string };
type Payment = { id: string; user_id: string; subscription_id: string | null; payment_method_id: string | null; amount_uzs: number; receipt_path: string | null; status: string; rejection_reason: string | null; created_at: string; reviewed_at: string | null; student: { id: string; email: string; display_name: string | null } | null; payment_method: { id: string; label: string; masked_number: string } | null };
type Draft = { label: string; masked_number: string; account_details: string; holder_name: string; instructions_uz: string; instructions_ru: string; is_active: boolean };
const blank: Draft = { label: "", masked_number: "", account_details: "", holder_name: "", instructions_uz: "", instructions_ru: "", is_active: true };
const formatMoney = (amount: number) => `${new Intl.NumberFormat("uz-UZ").format(amount)} so‘m`;
const formatDate = (value: string) => new Date(value).toLocaleString("uz-UZ");

export function PaymentAdminManager({ initialPayments, initialMethods }: { initialPayments: Payment[]; initialMethods: Method[] }) {
  const [payments, setPayments] = useState(initialPayments);
  const [methods, setMethods] = useState(initialMethods);
  const [draft, setDraft] = useState<Draft>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function reload() {
    const [paymentRes, methodRes] = await Promise.all([fetch("/api/admin/payments", { cache: "no-store" }), fetch("/api/admin/payment-methods", { cache: "no-store" })]);
    const [paymentBody, methodBody] = await Promise.all([paymentRes.json(), methodRes.json()]);
    if (!paymentRes.ok || !methodRes.ok) throw new Error(paymentBody.error || methodBody.error || "Admin ma’lumotlarini yuklab bo‘lmadi.");
    setPayments(paymentBody.payments ?? []);
    setMethods(methodBody.methods ?? []);
  }

  async function review(payment: Payment, decision: "approved" | "rejected", rejectionReason?: string) {
    if (decision === "approved" && !window.confirm(`${formatMoney(payment.amount_uzs)} to‘lovni tasdiqlab, obunani faollashtirasizmi?`)) return;
    setBusy(payment.id); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/payments/${payment.id}/review`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ decision, reason: rejectionReason }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "To‘lov ko‘rib chiqilmadi.");
      setNotice(decision === "approved" ? "To‘lov tasdiqlandi, obuna faollashtirildi." : "To‘lov rad etildi.");
      setRejecting(null); setReason("");
      await reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "So‘rov bajarilmadi."); }
    finally { setBusy(""); }
  }

  async function openReceipt(payment: Payment) {
    const popup = window.open("about:blank", "_blank", "noopener,noreferrer");
    setBusy(`receipt:${payment.id}`); setError("");
    try {
      const response = await fetch(`/api/admin/payments/${payment.id}/receipt`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Chek ochilmadi.");
      if (popup) popup.location.href = body.url;
      else window.location.href = body.url;
    } catch (cause) { popup?.close(); setError(cause instanceof Error ? cause.message : "Chek ochilmadi."); }
    finally { setBusy(""); }
  }

  function beginEdit(method?: Method) {
    if (method) {
      setEditing(method.id);
      setDraft({ label: method.label, masked_number: method.masked_number, account_details: method.account_details, holder_name: method.holder_name ?? "", instructions_uz: method.instructions_uz ?? "", instructions_ru: method.instructions_ru ?? "", is_active: method.is_active });
    } else { setEditing(null); setDraft(blank); }
    setShowForm(true);
  }

  async function saveMethod(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy("method"); setError(""); setNotice("");
    try {
      const response = await fetch(editing ? `/api/admin/payment-methods/${editing}` : "/api/admin/payment-methods", {
        method: editing ? "PATCH" : "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...draft, holder_name: draft.holder_name || null, instructions_uz: draft.instructions_uz || null, instructions_ru: draft.instructions_ru || null }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "To‘lov rekviziti saqlanmadi.");
      setNotice(editing ? "To‘lov rekviziti yangilandi." : "To‘lov rekviziti qo‘shildi.");
      setShowForm(false); setDraft(blank); setEditing(null);
      await reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "So‘rov bajarilmadi."); }
    finally { setBusy(""); }
  }

  async function toggleMethod(method: Method) {
    setBusy(method.id); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/payment-methods/${method.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ label: method.label, masked_number: method.masked_number, account_details: method.account_details, holder_name: method.holder_name, instructions_uz: method.instructions_uz, instructions_ru: method.instructions_ru, is_active: !method.is_active }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Holat o‘zgartirilmadi.");
      setNotice(method.is_active ? "To‘lov usuli o‘chirildi." : "To‘lov usuli faollashtirildi.");
      await reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Holat o‘zgartirilmadi."); }
    finally { setBusy(""); }
  }

  return <div>
    {error && <div className="alert" role="alert" style={{ marginBottom: 12 }}>{error}</div>}{notice && <div className="success" role="status" style={{ marginBottom: 12 }}>{notice}</div>}
    <section className="panel" style={{ marginBottom: 18, background: "var(--surface-2)" }}>
      <div className="panel-title"><div><h3>To‘lov rekvizitlari</h3><p className="muted">Talabalar uchun ko‘rinadigan karta yoki hisob ma’lumoti</p></div><button type="button" className="btn btn-outline btn-sm" onClick={() => beginEdit()}><Plus size={15}/>Rekvizit qo‘shish</button></div>
      {showForm && <form onSubmit={saveMethod} className="panel" style={{ marginBottom: 12 }}>
        <div className="panel-title"><h4>{editing ? "Rekvizitni tahrirlash" : "Yangi to‘lov rekviziti"}</h4><button type="button" className="icon-btn" onClick={() => setShowForm(false)} aria-label="Formani yopish"><X size={16}/></button></div>
        <div className="grid-2">
          <div className="field"><label htmlFor="pay-label">Nomi</label><input id="pay-label" required maxLength={80} value={draft.label} onChange={(e)=>setDraft({...draft,label:e.target.value})} placeholder="Humo karta"/></div>
          <div className="field"><label htmlFor="pay-mask">Qisqa ko‘rinish (masalan, **** 1234)</label><input id="pay-mask" required maxLength={64} value={draft.masked_number} onChange={(e)=>setDraft({...draft,masked_number:e.target.value})}/></div>
          <div className="field"><label htmlFor="pay-details">To‘lov uchun karta/hisob rekvizitlari</label><input id="pay-details" required maxLength={160} value={draft.account_details} onChange={(e)=>setDraft({...draft,account_details:e.target.value})} placeholder="Talaba pul o‘tkazishi uchun ma’lumot"/><span className="field-help">Bu ma’lumot faqat kirgan o‘quvchilarga ko‘rsatiladi.</span></div>
          <div className="field"><label htmlFor="pay-holder">Qabul qiluvchi</label><input id="pay-holder" maxLength={120} value={draft.holder_name} onChange={(e)=>setDraft({...draft,holder_name:e.target.value})}/></div>
          <div className="field"><label htmlFor="pay-uz">O‘zbekcha yo‘riqnoma</label><textarea id="pay-uz" maxLength={1000} value={draft.instructions_uz} onChange={(e)=>setDraft({...draft,instructions_uz:e.target.value})}/></div>
          <div className="field"><label htmlFor="pay-ru">Русская инструкция</label><textarea id="pay-ru" maxLength={1000} value={draft.instructions_ru} onChange={(e)=>setDraft({...draft,instructions_ru:e.target.value})}/></div>
        </div>
        <label className="field-help" style={{display:"flex",gap:8,alignItems:"center"}}><input type="checkbox" checked={draft.is_active} onChange={(e)=>setDraft({...draft,is_active:e.target.checked})}/>Talabalarga ko‘rsatilgan faol rekvizit</label>
        <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={busy==="method"}>{busy==="method"?<LoaderCircle size={15} className="spin"/>:null}Saqlash</button><button type="button" className="btn btn-outline" onClick={()=>setShowForm(false)}>Bekor qilish</button></div>
      </form>}
      {methods.length===0?<p className="muted">To‘lov rekvizitlari hozircha qo‘shilmagan.</p>:<div className="table-wrap"><table className="data-table"><thead><tr><th>Nomi</th><th>Ko‘rinadigan raqam</th><th>Rekvizit</th><th>Holat</th><th>Amallar</th></tr></thead><tbody>{methods.map((method)=><tr key={method.id}><td>{method.label}</td><td>{method.masked_number}</td><td>{method.account_details}</td><td><span className={`badge ${method.is_active?"gold":""}`}>{method.is_active?"Faol":"O‘chiq"}</span></td><td><div className="flex flex-wrap gap-2"><button className="btn btn-outline btn-sm" type="button" onClick={()=>beginEdit(method)}><Pencil size={13}/>Tahrirlash</button><button className="btn btn-outline btn-sm" type="button" disabled={busy===method.id} onClick={()=>void toggleMethod(method)}>{method.is_active?"O‘chirish":"Yoqish"}</button></div></td></tr>)}</tbody></table></div>}
    </section>

    <section className="panel">
      <div className="panel-title"><div><h3>To‘lovlarni ko‘rib chiqish</h3><p className="muted">Tasdiqlash obunani yoqadi; rad etishda sabab majburiy.</p></div><CreditCard size={19}/></div>
      {payments.length===0?<div className="empty-state"><CreditCard size={22}/><strong>To‘lov yozuvlari yo‘q</strong><span>Talabalar chek yuborgach, ular shu yerda ko‘rinadi.</span></div>:<div className="table-wrap"><table className="data-table"><thead><tr><th>O‘quvchi</th><th>Summa</th><th>To‘lov usuli</th><th>Yuborilgan</th><th>Holat</th><th>Chek / amallar</th></tr></thead><tbody>{payments.map((payment)=><tr key={payment.id}>
        <td><strong>{payment.student?.display_name || "O‘quvchi"}</strong><br/><span className="muted">{payment.student?.email ?? payment.user_id}</span></td>
        <td>{formatMoney(payment.amount_uzs)}</td><td>{payment.payment_method?.label ?? "—"}<br/><span className="muted">{payment.payment_method?.masked_number ?? ""}</span></td><td>{formatDate(payment.created_at)}</td>
        <td><span className={`badge ${payment.status==="approved"?"gold":""}`}>{payment.status==="approved"?"Tasdiqlangan":payment.status==="rejected"?"Rad etilgan":"Kutilmoqda"}</span>{payment.rejection_reason&&<p className="field-help">{payment.rejection_reason}</p>}</td>
        <td><div className="flex flex-wrap gap-2">{payment.receipt_path&&<button type="button" className="btn btn-outline btn-sm" disabled={busy===`receipt:${payment.id}`} onClick={()=>void openReceipt(payment)}><ExternalLink size={14}/>Chek</button>}{payment.status==="pending"&&<><button type="button" className="btn btn-primary btn-sm" disabled={!!busy} onClick={()=>void review(payment,"approved")}><Check size={14}/>Tasdiqlash</button><button type="button" className="btn btn-outline btn-sm" disabled={!!busy} onClick={()=>{setRejecting(payment.id);setReason("");}}>Rad etish</button></>}</div>
          {rejecting===payment.id&&<div className="field" style={{marginTop:8}}><label htmlFor={`reason-${payment.id}`}>Rad etish sababi</label><input id={`reason-${payment.id}`} maxLength={500} value={reason} onChange={(e)=>setReason(e.target.value)} required/><div className="flex gap-2"><button type="button" className="btn btn-outline btn-sm" disabled={!reason.trim()||!!busy} onClick={()=>void review(payment,"rejected",reason.trim())}>Rad etishni tasdiqlash</button><button type="button" className="btn btn-outline btn-sm" onClick={()=>setRejecting(null)}>Bekor qilish</button></div></div>}</td>
      </tr>)}</tbody></table></div>}
    </section>
  </div>;
}
