import { useRef, useState } from "react"
import { getMenu, resetMenu, setMenu, uid, updateMenu, useMenu } from "./store"
import { TAG_LABELS, type Category, type Item, type Settings, type Tag } from "./types"
import { compressImage, fmtPrice, placeholderArt } from "./util"

const box = "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm w-full outline-none focus:border-stone-600"
const btn = "rounded-full border border-stone-300 bg-white px-4 py-1.5 text-sm font-bold active:scale-95"
const primary = "rounded-full bg-stone-900 text-white px-5 py-2 text-sm font-bold active:scale-95"

export default function Admin() {
  const menu = useMenu()
  const [ok, setOk] = useState(() => sessionStorage.getItem("menu-admin") === "1")
  const [pin, setPin] = useState("")
  const [tab, setTab] = useState<"items" | "cats" | "info" | "tools">("items")

  if (!ok) {
    return (
      <div dir="rtl" className="min-h-dvh bg-stone-100 flex items-center justify-center p-6">
        <form
          className="bg-white rounded-2xl shadow p-6 w-full max-w-xs flex flex-col gap-3 text-center"
          onSubmit={(e) => {
            e.preventDefault()
            if (pin === menu.settings.pin) { sessionStorage.setItem("menu-admin", "1"); setOk(true) } else alert("الرقم السري غلط")
          }}
        >
          <div className="text-3xl">🔐</div>
          <div className="font-extrabold">إدارة المنيو</div>
          <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="الرقم السري" className={box + " text-center"} autoFocus />
          <button className={primary}>دخول</button>
          <a href="#/" className="text-xs text-stone-500">رجوع للمنيو</a>
          <p className="text-[11px] text-stone-400">الرقم الافتراضي 1234 — غيّريه من «معلومات المطعم». هذا قفل بسيط بالمتصفح وليس حماية حقيقية.</p>
        </form>
      </div>
    )
  }

  return (
    <div dir="rtl" className="min-h-dvh bg-stone-100 text-stone-900">
      <div className="sticky top-0 z-20 bg-white border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="font-extrabold">⚙️ إدارة المنيو</div>
          <div className="flex gap-2">
            <a href="#/" className={btn}>👁️ المنيو</a>
            <button className={btn} onClick={() => { sessionStorage.removeItem("menu-admin"); setOk(false) }}>خروج</button>
          </div>
        </div>
        <div className="max-w-3xl mx-auto px-4 pb-3 flex gap-2 overflow-x-auto no-scrollbar">
          {([["items", "🍽️ الأصناف"], ["cats", "🗂️ الأقسام"], ["info", "🏪 معلومات المطعم"], ["tools", "🧰 أدوات"]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold ${tab === k ? "bg-stone-900 text-white" : "bg-stone-100"}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className="max-w-3xl mx-auto p-4">
        {tab === "items" && <ItemsTab />}
        {tab === "cats" && <CatsTab />}
        {tab === "info" && <InfoTab />}
        {tab === "tools" && <ToolsTab />}
      </div>
    </div>
  )
}

/* ---------------- الأصناف ---------------- */
function ItemsTab() {
  const { categories, items, settings: s } = useMenu()
  const [edit, setEdit] = useState<Item | null>(null)
  const newItem = (): Item => ({ id: uid(), categoryId: categories[0]?.id || "", name: "", desc: "", price: 0, tags: [], available: true, emoji: "🍽️" })
  const move = (id: string, d: number) =>
    updateMenu((m) => {
      const arr = [...m.items]
      const i = arr.findIndex((x) => x.id === id)
      // نحرك ضمن نفس القسم فقط
      let j = i + d
      while (j >= 0 && j < arr.length && arr[j].categoryId !== arr[i].categoryId) j += d
      if (j < 0 || j >= arr.length) return m
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
      return { ...m, items: arr }
    })

  return (
    <div className="flex flex-col gap-5">
      <button className={primary + " self-start"} onClick={() => setEdit(newItem())} disabled={!categories.length}>＋ صنف جديد</button>
      {!categories.length && <p className="text-sm text-red-600">أضيفي قسم أول من تبويب الأقسام.</p>}
      {categories.map((c) => {
        const list = items.filter((i) => i.categoryId === c.id)
        return (
          <section key={c.id}>
            <h3 className="font-extrabold mb-2">{c.emoji} {c.name} <span className="text-xs text-stone-400">({list.length})</span></h3>
            <div className="flex flex-col gap-2">
              {list.map((i) => (
                <div key={i.id} className="bg-white rounded-xl p-2.5 flex items-center gap-3 border border-stone-200">
                  <img src={i.image || placeholderArt(i.emoji || "🍽️", s.accent)} className="h-12 w-12 rounded-lg object-cover" alt="" />
                  <button className="flex-1 min-w-0 text-right" onClick={() => setEdit(i)}>
                    <div className="font-bold text-sm truncate">{i.name || "بدون اسم"} {!i.available && <span className="text-red-600 text-xs">(غير متوفر)</span>}</div>
                    <div className="text-xs text-stone-500">{fmtPrice(i.price, s.currency)}</div>
                  </button>
                  <div className="flex gap-1">
                    <button className={btn + " !px-2.5"} onClick={() => move(i.id, -1)}>↑</button>
                    <button className={btn + " !px-2.5"} onClick={() => move(i.id, 1)}>↓</button>
                  </div>
                </div>
              ))}
              {!list.length && <div className="text-xs text-stone-400">ما فيه أصناف بهذا القسم.</div>}
            </div>
          </section>
        )
      })}
      {edit && <ItemForm item={edit} onClose={() => setEdit(null)} />}
    </div>
  )
}

function ItemForm({ item, onClose }: { item: Item; onClose: () => void }) {
  const { categories, items } = useMenu()
  const [f, setF] = useState<Item>(item)
  const [busy, setBusy] = useState(false)
  const exists = items.some((i) => i.id === f.id)
  const fileRef = useRef<HTMLInputElement>(null)
  const set = <K extends keyof Item>(k: K, v: Item[K]) => setF((p) => ({ ...p, [k]: v }))
  const toggleTag = (t: Tag) => set("tags", f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t])

  const save = () => {
    if (!f.name.trim()) return alert("اكتبي اسم الصنف")
    const clean: Item = { ...f, name: f.name.trim(), price: Number(f.price) || 0, oldPrice: f.oldPrice ? Number(f.oldPrice) : undefined }
    updateMenu((m) => ({ ...m, items: exists ? m.items.map((i) => (i.id === clean.id ? clean : i)) : [...m.items, clean] }))
    onClose()
  }
  const del = () => {
    if (!confirm("حذف هذا الصنف؟")) return
    updateMenu((m) => ({ ...m, items: m.items.filter((i) => i.id !== f.id) }))
    onClose()
  }
  const dup = () => {
    updateMenu((m) => ({ ...m, items: [...m.items, { ...f, id: uid(), name: f.name + " (نسخة)" }] }))
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="bg-stone-50 w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        <div className="font-extrabold text-lg">{exists ? "تعديل صنف" : "صنف جديد"}</div>
        <L t="القسم">
          <select className={box} value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
          </select>
        </L>
        <div className="grid grid-cols-2 gap-3">
          <L t="الاسم"><input className={box} value={f.name} onChange={(e) => set("name", e.target.value)} /></L>
          <L t="الاسم بالإنجليزي (اختياري)"><input className={box} dir="ltr" value={f.nameEn || ""} onChange={(e) => set("nameEn", e.target.value)} /></L>
        </div>
        <L t="الوصف"><textarea className={box} rows={2} value={f.desc} onChange={(e) => set("desc", e.target.value)} /></L>
        <div className="grid grid-cols-2 gap-3">
          <L t="السعر"><input className={box} type="number" inputMode="decimal" value={f.price} onChange={(e) => set("price", e.target.value as any)} /></L>
          <L t="السعر قبل الخصم (اختياري)"><input className={box} type="number" inputMode="decimal" value={f.oldPrice ?? ""} onChange={(e) => set("oldPrice", (e.target.value === "" ? undefined : e.target.value) as any)} /></L>
        </div>
        <L t="الصورة">
          <div className="flex items-center gap-3">
            <img src={f.image || placeholderArt(f.emoji || "🍽️", "#c2410c")} className="h-16 w-16 rounded-xl object-cover" alt="" />
            <div className="flex flex-col gap-1.5">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setBusy(true)
                try { set("image", await compressImage(file)) } catch { alert("تعذّر قراءة الصورة") }
                setBusy(false)
                e.target.value = ""
              }} />
              <button type="button" className={btn} onClick={() => fileRef.current?.click()} disabled={busy}>{busy ? "..." : "📷 رفع صورة"}</button>
              {f.image && <button type="button" className="text-xs text-red-600 text-right" onClick={() => set("image", undefined)}>حذف الصورة</button>}
            </div>
            <input className={box + " !w-20 text-center text-xl"} maxLength={4} value={f.emoji || ""} onChange={(e) => set("emoji", e.target.value)} title="إيموجي بديل لما ما فيه صورة" />
          </div>
          <div className="text-[11px] text-stone-400 mt-1">بدون صورة يظهر الإيموجي (الخانة اليسار). أو الصق رابط صورة:</div>
          <input className={box + " mt-1"} dir="ltr" placeholder="https://..." value={f.image?.startsWith("data:") ? "" : f.image || ""} onChange={(e) => set("image", e.target.value || undefined)} />
        </L>
        <L t="علامات">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TAG_LABELS) as Tag[]).map((t) => (
              <button key={t} type="button" onClick={() => toggleTag(t)} className={`rounded-full border px-3 py-1 text-xs font-bold ${f.tags.includes(t) ? "bg-stone-900 text-white border-stone-900" : "bg-white border-stone-300"}`}>{TAG_LABELS[t]}</button>
            ))}
          </div>
        </L>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={f.available} onChange={(e) => set("available", e.target.checked)} className="h-4 w-4" /> متوفر حالياً
        </label>
        <div className="flex gap-2 pt-2">
          <button className={primary + " flex-1"} onClick={save}>حفظ</button>
          <button className={btn} onClick={onClose}>إلغاء</button>
        </div>
        {exists && (
          <div className="flex gap-4 text-xs">
            <button className="text-stone-600" onClick={dup}>⧉ نسخ الصنف</button>
            <button className="text-red-600" onClick={del}>🗑 حذف الصنف</button>
          </div>
        )}
      </div>
    </div>
  )
}

function L({ t, children }: { t: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1 text-xs font-bold text-stone-600"><span>{t}</span>{children}</label>
}

/* ---------------- الأقسام ---------------- */
function CatsTab() {
  const { categories, items } = useMenu()
  const upd = (id: string, p: Partial<Category>) => updateMenu((m) => ({ ...m, categories: m.categories.map((c) => (c.id === id ? { ...c, ...p } : c)) }))
  const move = (i: number, d: number) =>
    updateMenu((m) => {
      const a = [...m.categories]
      const j = i + d
      if (j < 0 || j >= a.length) return m
      ;[a[i], a[j]] = [a[j], a[i]]
      return { ...m, categories: a }
    })
  const del = (c: Category) => {
    const n = items.filter((i) => i.categoryId === c.id).length
    if (!confirm(n ? `القسم فيه ${n} صنف، وراح ينحذفون معه. تكملين؟` : "حذف القسم؟")) return
    updateMenu((m) => ({ ...m, categories: m.categories.filter((x) => x.id !== c.id), items: m.items.filter((i) => i.categoryId !== c.id) }))
  }
  return (
    <div className="flex flex-col gap-3">
      <button className={primary + " self-start"} onClick={() => updateMenu((m) => ({ ...m, categories: [...m.categories, { id: uid("c-"), name: "قسم جديد", emoji: "🍽️" }] }))}>＋ قسم جديد</button>
      {categories.map((c, i) => (
        <div key={c.id} className="bg-white rounded-xl border border-stone-200 p-3 flex flex-col gap-2">
          <div className="flex gap-2">
            <input className={box + " !w-16 text-center text-xl"} maxLength={4} value={c.emoji} onChange={(e) => upd(c.id, { emoji: e.target.value })} />
            <input className={box} value={c.name} onChange={(e) => upd(c.id, { name: e.target.value })} />
            <input className={box} dir="ltr" placeholder="English" value={c.nameEn || ""} onChange={(e) => upd(c.id, { nameEn: e.target.value })} />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button className={btn + " !px-3"} onClick={() => move(i, -1)}>↑</button>
            <button className={btn + " !px-3"} onClick={() => move(i, 1)}>↓</button>
            <span className="text-stone-400">{items.filter((x) => x.categoryId === c.id).length} صنف</span>
            <button className="mr-auto text-red-600" onClick={() => del(c)}>🗑 حذف</button>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------------- معلومات المطعم ---------------- */
function InfoTab() {
  const { settings: s } = useMenu()
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => updateMenu((m) => ({ ...m, settings: { ...m.settings, [k]: v } }))
  const up = async (k: "logo" | "cover", file?: File) => {
    if (!file) return
    try { set(k, await compressImage(file, k === "cover" ? 1400 : 400)) } catch { alert("تعذّر قراءة الصورة") }
  }
  return (
    <div className="flex flex-col gap-3 bg-white rounded-2xl border border-stone-200 p-4">
      <L t="اسم المطعم"><input className={box} value={s.name} onChange={(e) => set("name", e.target.value)} /></L>
      <L t="وصف قصير"><input className={box} value={s.tagline} onChange={(e) => set("tagline", e.target.value)} /></L>
      <div className="grid grid-cols-2 gap-3">
        <L t="الشعار"><input type="file" accept="image/*" className="text-xs" onChange={(e) => up("logo", e.target.files?.[0])} /></L>
        <L t="صورة الغلاف"><input type="file" accept="image/*" className="text-xs" onChange={(e) => up("cover", e.target.files?.[0])} /></L>
      </div>
      {(s.logo || s.cover) && (
        <div className="flex gap-3 text-xs">
          {s.logo && <button className="text-red-600" onClick={() => set("logo", "")}>حذف الشعار</button>}
          {s.cover && <button className="text-red-600" onClick={() => set("cover", "")}>حذف الغلاف</button>}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <L t="العملة"><input className={box} value={s.currency} onChange={(e) => set("currency", e.target.value)} /></L>
        <L t="اللون الأساسي">
          <div className="flex gap-2">
            <input type="color" value={s.accent} onChange={(e) => set("accent", e.target.value)} className="h-10 w-12 rounded border border-stone-300" />
            <input className={box} dir="ltr" value={s.accent} onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && set("accent", e.target.value)} />
          </div>
        </L>
      </div>
      <L t="المظهر">
        <div className="flex gap-2">
          {(["light", "dark"] as const).map((t) => (
            <button key={t} className={`${btn} ${s.theme === t ? "!bg-stone-900 !text-white" : ""}`} onClick={() => set("theme", t)}>{t === "light" ? "☀️ فاتح" : "🌙 داكن"}</button>
          ))}
        </div>
      </L>
      <div className="grid grid-cols-2 gap-3">
        <L t="رقم الهاتف"><input className={box} dir="ltr" value={s.phone} onChange={(e) => set("phone", e.target.value)} /></L>
        <L t="واتساب (دولي بدون +)"><input className={box} dir="ltr" placeholder="9647701234567" value={s.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} /></L>
      </div>
      <L t="انستغرام (رابط أو @اسم)"><input className={box} dir="ltr" value={s.instagram} onChange={(e) => set("instagram", e.target.value)} /></L>
      <L t="العنوان"><input className={box} value={s.address} onChange={(e) => set("address", e.target.value)} /></L>
      <L t="ساعات العمل"><input className={box} value={s.hours} onChange={(e) => set("hours", e.target.value)} /></L>
      <label className="flex items-center gap-2 text-sm font-bold">
        <input type="checkbox" checked={s.orderEnabled} onChange={(e) => set("orderEnabled", e.target.checked)} className="h-4 w-4" />
        تفعيل السلة وإرسال الطلب عبر واتساب
      </label>
      <L t="الرقم السري لصفحة الإدارة"><input className={box} dir="ltr" value={s.pin} onChange={(e) => set("pin", e.target.value)} /></L>
    </div>
  )
}

/* ---------------- أدوات ---------------- */
function ToolsTab() {
  const fileRef = useRef<HTMLInputElement>(null)
  return (
    <div className="flex flex-col gap-3">
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col gap-2">
        <div className="font-extrabold">📱 باركود المنيو</div>
        <p className="text-xs text-stone-500">صفحة جاهزة للطباعة فيها باركود يفتح المنيو.</p>
        <a href="#/qr" className={primary + " self-start"}>فتح صفحة الباركود</a>
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col gap-2">
        <div className="font-extrabold">💾 نسخة احتياطية</div>
        <p className="text-xs text-stone-500">كل البيانات محفوظة بمتصفحك فقط. صدّري نسخة بشكل دوري، أو انقلي منيوك لجهاز ثاني.</p>
        <div className="flex gap-2 flex-wrap">
          <button className={primary} onClick={() => {
            const a = document.createElement("a")
            a.href = URL.createObjectURL(new Blob([JSON.stringify(getMenu(), null, 2)], { type: "application/json" }))
            a.download = "menu-backup.json"
            a.click()
          }}>⬇️ تصدير</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            try {
              const m = JSON.parse(await f.text())
              if (!m?.settings || !Array.isArray(m.categories) || !Array.isArray(m.items)) throw new Error()
              if (confirm("استيراد هذي النسخة يستبدل المنيو الحالي. تكملين؟")) setMenu(m)
            } catch { alert("الملف مو نسخة منيو صحيحة") }
            e.target.value = ""
          }} />
          <button className={btn} onClick={() => fileRef.current?.click()}>⬆️ استيراد</button>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-red-200 p-4 flex flex-col gap-2">
        <div className="font-extrabold text-red-700">♻️ إرجاع المنيو الافتراضي</div>
        <p className="text-xs text-stone-500">يمسح كل تعديلاتك ويرجع الأمثلة الأصلية.</p>
        <button className={btn + " self-start !border-red-300 !text-red-700"} onClick={() => confirm("متأكدة؟ كل التعديلات راح تنمسح.") && resetMenu()}>إرجاع الافتراضي</button>
      </div>
    </div>
  )
}
