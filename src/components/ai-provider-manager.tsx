"use client";

import { FormEvent, useState } from "react";
import { Check, CircleAlert, LoaderCircle, Pencil, Plus, ShieldCheck, Trash2, Wifi, X } from "lucide-react";

type Assignment = { service_code: string; priority: number; is_allowed_fallback: boolean };
type Provider = {
  id: string; name: string; provider: string; model: string; base_url: string | null;
  is_active: boolean; last_checked_at: string | null; last_status: string; last_error_code: string | null;
  assignments?: Assignment[];
};
type ServiceCode = "general_tutor" | "english" | "russian" | "essay" | "exam" | "other";
const services: { code: ServiceCode; label: string }[] = [
  { code: "general_tutor", label: "AI ustoz" }, { code: "english", label: "Ingliz tili" },
  { code: "russian", label: "Rus tili" }, { code: "essay", label: "Essay tekshirish" },
  { code: "exam", label: "DTM / fanlar" }, { code: "other", label: "Boshqa xizmat" },
];
type ServiceChoice = { service_code: ServiceCode; priority: number; is_allowed_fallback: boolean };
type FormValues = { name: string; provider: string; model: string; baseUrl: string | null; apiKey?: string; services: ServiceChoice[] };

function ProviderForm({ initial, saving, onSave, onCancel }: {
  initial?: Provider; saving: boolean; onSave: (values: FormValues) => void; onCancel: () => void;
}) {
  const [modes, setModes] = useState<Record<string, "primary" | "fallback" | "off">>(() => {
    const values: Record<string, "primary" | "fallback" | "off"> = {};
    initial?.assignments?.forEach((item) => { values[item.service_code] = item.is_allowed_fallback ? "fallback" : "primary"; });
    return values;
  });
  const [priorities, setPriorities] = useState<Record<string, number>>(() => {
    const values: Record<string, number> = {};
    initial?.assignments?.forEach((item) => { values[item.service_code] = item.priority; });
    return values;
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const key = String(form.get("apiKey") ?? "");
    onSave({
      name: String(form.get("name") ?? "").trim(), provider: String(form.get("provider") ?? "").trim(),
      model: String(form.get("model") ?? "").trim(), baseUrl: String(form.get("baseUrl") ?? "").trim() || null,
      ...(key ? { apiKey: key } : {}),
      services: services.filter((s) => modes[s.code] && modes[s.code] !== "off").map((s) => ({
        service_code: s.code, priority: priorities[s.code] ?? (modes[s.code] === "fallback" ? 100 : 10), is_allowed_fallback: modes[s.code] === "fallback",
      })),
    });
  }
  return <form className="panel" onSubmit={submit} style={{ marginBottom: 18, background: "var(--surface-2)" }}>
    <div className="panel-title"><h3>{initial ? "AI providerini tahrirlash" : "Yangi AI qo‘shish"}</h3><button type="button" className="btn btn-outline btn-sm" onClick={onCancel}><X size={14}/>Yopish</button></div>
    <div className="grid-2">
      <div className="field"><label htmlFor="p-name">AI nomi</label><input id="p-name" name="name" required maxLength={80} defaultValue={initial?.name} placeholder="Essay AI"/></div>
      <div className="field"><label htmlFor="p-provider">Provider/protokol</label><input id="p-provider" name="provider" required maxLength={64} defaultValue={initial?.provider} placeholder="openai-compatible"/><span className="field-help">Sinov faqat OpenAI Chat Completions formatini va ruxsat etilgan HTTPS provider hostlarini qo‘llaydi.</span></div>
      <div className="field"><label htmlFor="p-model">Model nomi</label><input id="p-model" name="model" required maxLength={120} defaultValue={initial?.model} placeholder="model-id"/></div>
      <div className="field"><label htmlFor="p-url">API Base URL (ixtiyoriy)</label><input id="p-url" name="baseUrl" type="url" defaultValue={initial?.base_url ?? ""} placeholder="https://api.example.com/v1"/></div>
    </div>
    <div className="field"><label htmlFor="p-key">{initial ? "Yangi API kaliti (ixtiyoriy)" : "API kaliti"}</label><input id="p-key" name="apiKey" type="password" autoComplete="new-password" required={!initial} minLength={8} maxLength={8192} placeholder={initial ? "Bo‘sh qoldirsangiz kalit o‘zgarmaydi" : "Kalit serverda shifrlanadi"}/><span className="field-help">Kalit bazadan brauzerga qaytarilmaydi. Kalit almashtirilsa, provider qayta test qilinmaguncha o‘chadi.</span></div>
    <div className="field"><label>Xizmat va yo‘nalish</label><div className="grid-2">{services.map((service) => <label key={service.code} style={{ display: "grid", gridTemplateColumns: "1fr auto 76px", alignItems: "center", gap: 8 }}><span>{service.label}</span><select aria-label={`${service.label} uchun provider vazifasi`} value={modes[service.code] ?? "off"} onChange={(event) => { const mode = event.target.value as "primary" | "fallback" | "off"; setModes((current) => ({ ...current, [service.code]: mode })); if (priorities[service.code] === undefined && mode !== "off") setPriorities((current) => ({ ...current, [service.code]: mode === "fallback" ? 100 : 10 })); }}><option value="off">Biriktirilmagan</option><option value="primary">Asosiy</option><option value="fallback">Zaxira</option></select>{modes[service.code] && modes[service.code] !== "off" ? <input type="number" min={1} max={10000} step={1} aria-label={`${service.label} ustuvorlik raqami`} value={priorities[service.code] ?? (modes[service.code] === "fallback" ? 100 : 10)} onChange={(event) => setPriorities((current) => ({ ...current, [service.code]: Math.max(1, Number(event.target.value) || 1) }))}/> : <span/>}</label>)}</div><span className="field-help">Har bir xizmat uchun faqat bitta asosiy provider bo‘lishi mumkin; zaxira provider alohida tanlanadi.</span></div>
    <div style={{ display: "flex", gap: 8 }}><button disabled={saving} className="btn btn-primary" type="submit">{saving ? <LoaderCircle size={16} className="spin"/> : null}{initial ? "O‘zgarishlarni saqlash" : "Saqlash"}</button><button type="button" className="btn btn-outline" onClick={onCancel}>Bekor qilish</button></div>
  </form>;
}

export function AIProviderManager({ initialProviders }: { initialProviders: Provider[] }) {
  const [items, setItems] = useState(initialProviders);
  const [formMode, setFormMode] = useState<"add" | string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [testing, setTesting] = useState<string | null>(null);
  const [changing, setChanging] = useState<string | null>(null);

  async function save(values: FormValues, id?: string) {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(id ? `/api/admin/ai/providers/${id}` : "/api/admin/ai/providers", {
        method: id ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(values),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Provider saqlanmadi.");
      setItems((current) => id ? current.map((item) => item.id === id ? body.provider : item) : [body.provider, ...current]);
      setNotice(id ? "Provider yangilandi. API kaliti o‘zgargan bo‘lsa, avval test qilib, so‘ng qayta faollashtiring." : "Provider saqlandi. Kalit serverda shifrlangan holda saqlandi.");
      setFormMode(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "So‘rov bajarilmadi."); }
    finally { setBusy(false); }
  }
  async function test(id: string) {
    setTesting(id); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/ai/providers/${id}/test`, { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || body.error || "API tekshiruvi bajarilmadi.");
      setNotice(body.message || "API ishlayapti.");
      setItems((current) => current.map((item) => item.id === id ? { ...item, last_status: body.code ?? "healthy", last_checked_at: new Date().toISOString() } : item));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Provider bilan aloqa xatosi."); }
    finally { setTesting(null); }
  }
  async function activate(provider: Provider) {
    setChanging(provider.id); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/ai/providers/${provider.id}/activate`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ active: !provider.is_active }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Provider holatini o‘zgartirib bo‘lmadi.");
      setItems((current) => current.map((item) => item.id === provider.id ? { ...item, is_active: !provider.is_active } : item));
      setNotice(provider.is_active ? "Provider vaqtincha o‘chirildi." : "Provider faollashtirildi.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Provider holatini o‘zgartirib bo‘lmadi."); }
    finally { setChanging(null); }
  }
  async function remove(provider: Provider) {
    if (!window.confirm(`${provider.name} providerini o‘chirishni tasdiqlaysizmi? Asosiy xizmatga biriktirilgan bo‘lsa, avval assignment’ni o‘zgartirish talab qilinadi.`)) return;
    setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/ai/providers/${provider.id}`, { method: "DELETE" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "O‘chirish bajarilmadi.");
      setItems((current) => current.filter((item) => item.id !== provider.id));
      setNotice("Provider o‘chirildi.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "O‘chirish bajarilmadi."); }
  }

  const edited = formMode && formMode !== "add" ? items.find((provider) => provider.id === formMode) : undefined;
  return <>
    <div className="flex flex-wrap gap-3" style={{ marginBottom: 14 }}><span className="badge gold"><ShieldCheck size={13}/> Kalitlar serverda shifrlanadi</span><span className="badge">Faollashtirishdan oldin muvaffaqiyatli test shart</span></div>
    {error && <div className="alert" role="alert" style={{ marginBottom: 12 }}><CircleAlert size={16}/>{error}</div>}
    {notice && <div className="success" role="status" style={{ marginBottom: 12 }}>{notice}</div>}
    {formMode === "add" && <ProviderForm saving={busy} onSave={(values) => save(values)} onCancel={() => setFormMode(null)}/>}
    {edited && <ProviderForm key={edited.id} initial={edited} saving={busy} onSave={(values) => save(values, edited.id)} onCancel={() => setFormMode(null)}/>}
    {!formMode && <button className="btn btn-outline" type="button" onClick={() => setFormMode("add")} style={{ marginBottom: 18 }}><Plus size={16}/>Yangi AI qo‘shish</button>}
    {items.length === 0 ? <div className="empty-state"><Wifi size={23}/><strong>AI provider kiritilmagan</strong><span>Provider qo‘shish uchun Supabase server kalitlari va AI_CREDENTIALS_MASTER_KEY kerak.</span></div> : <div className="table-wrap"><table className="data-table"><thead><tr><th>Nomi / model</th><th>Provider</th><th>Xizmatlar</th><th>Holat</th><th>Oxirgi test</th><th>Amallar</th></tr></thead><tbody>{items.map((provider) => <tr key={provider.id}>
      <td><strong>{provider.name}</strong><br/><span className="muted">{provider.model}</span></td><td>{provider.provider}</td>
      <td>{provider.assignments?.length ? provider.assignments.map((assignment) => <span key={assignment.service_code} className="badge" style={{ margin: 2 }}>{services.find((service) => service.code === assignment.service_code)?.label ?? assignment.service_code}{assignment.is_allowed_fallback ? " · zaxira" : " · asosiy"}</span>) : <span className="muted">Biriktirilmagan</span>}</td>
      <td><span className={`badge ${provider.is_active ? "gold" : ""}`}>{provider.is_active ? "Faol" : provider.last_status === "healthy" ? "Tekshirildi" : "O‘chiq"}</span></td>
      <td>{provider.last_checked_at ? new Date(provider.last_checked_at).toLocaleString("uz-UZ") : "Tekshirilmagan"}</td>
      <td><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><button type="button" className="btn btn-outline btn-sm" onClick={() => test(provider.id)} disabled={testing === provider.id}>{testing === provider.id ? <LoaderCircle size={14} className="spin"/> : <Check size={14}/>}Test</button><button type="button" className="btn btn-outline btn-sm" onClick={() => activate(provider)} disabled={changing === provider.id}>{changing === provider.id ? <LoaderCircle size={14} className="spin"/> : null}{provider.is_active ? "O‘chirish" : "Faollashtirish"}</button><button type="button" aria-label="Providerni tahrirlash" className="icon-btn" onClick={() => setFormMode(provider.id)}><Pencil size={15}/></button><button type="button" aria-label="Providerni o‘chirish" className="icon-btn" onClick={() => remove(provider)}><Trash2 size={15}/></button></div></td>
    </tr>)}</tbody></table></div>}
  </>;
}
