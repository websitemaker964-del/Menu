import { useEffect, useMemo, useRef, useState } from "react"
import { useMenu } from "./store"
import { TAG_LABELS, type Item } from "./types"
import { cleanPhone, fmtPrice, placeholderArt } from "./util"

export default function MenuView() {
  const { settings: s, categories, items } = useMenu()
  const dark = s.theme === "dark"
  const [q, setQ] = useState("")
  const [open, setOpen] = useState<Item | null>(null)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [active, setActive] = useState(categories[0]?.id || "")
  const chipsRef = useRef<HTMLDivElement>(null)

  const t = dark
    ? { bg: "#16110e", card: "#211a16", text: "#f5ece4", sub: "#b9a99b", line: "#3a2f28" }
    : { bg: "#faf6f1", card: "#ffffff", text: "#2a1d14", sub: "#7a675a", line: "#eadfd3" }

  const norm = (x: string) => x.toLowerCase().trim()
  const visible = useMemo(() => {
    const k = norm(q)
    return items.filter((i) => !k || norm(i.name).includes(k) || norm(i.nameEn || "").includes(k) || norm(i.desc).includes(k))
  }, [items, q])

  // تمييز القسم الحالي أثناء النزول
  useEffect(() => {
    const els = categories.map((c) => document.getElementById("cat-" + c.id)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const io = new IntersectionObserver(
      (es) => {
        const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (v) setActive(v.target.id.replace("cat-", ""))
      },
      { rootMargin: "-120px 0px -65% 0px" },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [categories, visible.length])

  useEffect(() => {
    const chip = chipsRef.current?.querySelector<HTMLElement>(`[data-cat="${active}"]`)
    chip?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" })
  }, [active])

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items])
  const cartLines = Object.entries(cart).filter(([id, n]) => n > 0 && byId.has(id)).map(([id, n]) => ({ item: byId.get(id)!, n }))
  const count = cartLines.reduce((a, l) => a + l.n, 0)
  const total = cartLines.reduce((a, l) => a + l.n * l.item.price, 0)
  const add = (id: string, d = 1) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + d) }))

  const sendOrder = () => {
    const lines = cartLines.map((l) => `• ${l.item.name} × ${l.n} = ${fmtPrice(l.item.price * l.n, s.currency)}`)
    const msg = `طلب جديد من المنيو:\n${lines.join("\n")}\n\nالمجموع: ${fmtPrice(total, s.currency)}`
    window.open(`https://wa.me/${cleanPhone(s.whatsapp)}?text=${encodeURIComponent(msg)}`, "_blank")
  }

  const art = (i: Item) => i.image || placeholderArt(i.emoji || "🍽️", s.accent)

  return (
    <div dir="rtl" style={{ background: t.bg, color: t.text, minHeight: "100dvh" }} className="pb-28">
      {/* الغلاف */}
      <header className="relative" style={{ background: s.cover ? `center/cover url(${s.cover})` : `linear-gradient(135deg, ${s.accent}, ${s.accent}88)` }}>
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,.15), rgba(0,0,0,.55))" }} />
        <div className="relative max-w-3xl mx-auto px-5 pt-14 pb-8 text-center text-white">
          {s.logo ? (
            <img src={s.logo} alt="" className="mx-auto h-20 w-20 rounded-full object-cover border-2 border-white/70 mb-3" />
          ) : (
            <div className="mx-auto h-20 w-20 rounded-full bg-white/20 border-2 border-white/60 flex items-center justify-center text-4xl mb-3">🍽️</div>
          )}
          <h1 className="text-3xl font-extrabold">{s.name}</h1>
          {s.tagline && <p className="mt-1 text-sm opacity-90">{s.tagline}</p>}
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
            {s.hours && <span className="rounded-full bg-black/30 px-3 py-1">🕒 {s.hours}</span>}
            {s.address && <span className="rounded-full bg-black/30 px-3 py-1">📍 {s.address}</span>}
          </div>
        </div>
      </header>

      {/* البحث والأقسام */}
      <div className="sticky top-0 z-30" style={{ background: t.bg, borderBottom: `1px solid ${t.line}` }}>
        <div className="max-w-3xl mx-auto px-4 pt-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="🔍 ابحثي عن صنف..."
            className="w-full rounded-full px-4 py-2.5 text-sm outline-none"
            style={{ background: t.card, border: `1px solid ${t.line}`, color: t.text }}
          />
          <div ref={chipsRef} className="no-scrollbar flex gap-2 overflow-x-auto py-3">
            {categories.map((c) => (
              <a
                key={c.id}
                data-cat={c.id}
                href={"#cat-" + c.id}
                onClick={(e) => { e.preventDefault(); document.getElementById("cat-" + c.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); setActive(c.id) }}
                className="shrink-0 rounded-full px-4 py-1.5 text-sm font-bold whitespace-nowrap transition"
                style={active === c.id ? { background: s.accent, color: "#fff" } : { background: t.card, border: `1px solid ${t.line}`, color: t.sub }}
              >
                {c.emoji} {c.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4">
        {categories.map((c) => {
          const list = visible.filter((i) => i.categoryId === c.id)
          if (!list.length) return null
          return (
            <section key={c.id} id={"cat-" + c.id} className="pt-6" style={{ scrollMarginTop: 130 }}>
              <h2 className="text-xl font-extrabold mb-3 flex items-baseline gap-2">
                <span>{c.emoji} {c.name}</span>
                {c.nameEn && <span className="text-xs font-normal" style={{ color: t.sub }}>{c.nameEn}</span>}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {list.map((i) => (
                  <button
                    key={i.id}
                    onClick={() => setOpen(i)}
                    className="flex gap-3 rounded-2xl p-2.5 text-right transition active:scale-[.99]"
                    style={{ background: t.card, border: `1px solid ${t.line}`, opacity: i.available ? 1 : 0.5 }}
                  >
                    <img src={art(i)} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-xl object-cover" />
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="font-bold leading-snug">{i.name}</div>
                      {i.desc && <div className="text-xs mt-0.5 line-clamp-2" style={{ color: t.sub }}>{i.desc}</div>}
                      <div className="mt-auto pt-1 flex items-center gap-2">
                        <span className="font-extrabold" style={{ color: s.accent }}>{fmtPrice(i.price, s.currency)}</span>
                        {i.oldPrice ? <span className="text-xs line-through" style={{ color: t.sub }}>{i.oldPrice.toLocaleString("en")}</span> : null}
                        {!i.available && <span className="text-[11px] rounded-full bg-red-600 text-white px-2 py-0.5">غير متوفر</span>}
                      </div>
                      {i.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {i.tags.map((g) => <span key={g} className="text-[10px] rounded-full px-2 py-0.5" style={{ background: s.accent + "22", color: s.accent }}>{TAG_LABELS[g]}</span>)}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )
        })}
        {visible.length === 0 && <p className="text-center py-16" style={{ color: t.sub }}>ما لقينا صنف بهذا الاسم 🤍</p>}

        <footer className="mt-10 pb-4 text-center text-sm flex flex-col items-center gap-2" style={{ color: t.sub }}>
          <div className="flex flex-wrap justify-center gap-2">
            {s.phone && <a href={`tel:${cleanPhone(s.phone)}`} className="rounded-full px-4 py-1.5" style={{ background: t.card, border: `1px solid ${t.line}` }}>📞 اتصال</a>}
            {s.whatsapp && <a href={`https://wa.me/${cleanPhone(s.whatsapp)}`} className="rounded-full px-4 py-1.5" style={{ background: t.card, border: `1px solid ${t.line}` }}>💬 واتساب</a>}
            {s.instagram && <a href={s.instagram.startsWith("http") ? s.instagram : `https://instagram.com/${s.instagram.replace("@", "")}`} className="rounded-full px-4 py-1.5" style={{ background: t.card, border: `1px solid ${t.line}` }}>📷 انستغرام</a>}
          </div>
          <a href="#/admin" className="text-[11px] opacity-40">إدارة المنيو</a>
        </footer>
      </main>

      {/* سلة الطلب */}
      {s.orderEnabled && count > 0 && !open && !cartOpen && (
        <button
          onClick={() => setCartOpen(true)}
          className="fixed bottom-4 left-4 right-4 max-w-3xl mx-auto z-40 rounded-2xl py-3.5 px-5 text-white font-bold flex items-center justify-between shadow-xl fade-in"
          style={{ background: s.accent }}
        >
          <span>🛒 سلتي ({count})</span>
          <span>{fmtPrice(total, s.currency)}</span>
        </button>
      )}

      {/* تفاصيل الصنف */}
      {open && (
        <Sheet onClose={() => setOpen(null)} bg={t.card} text={t.text}>
          <img src={art(open)} alt="" className={`w-full h-56 ${open.image ? "object-cover" : "object-contain"}`} style={{ background: s.accent + "18" }} />
          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-2xl font-extrabold">{open.name}</h3>
                {open.nameEn && <div className="text-xs" style={{ color: t.sub }}>{open.nameEn}</div>}
              </div>
              <div className="text-xl font-extrabold whitespace-nowrap" style={{ color: s.accent }}>{fmtPrice(open.price, s.currency)}</div>
            </div>
            {open.desc && <p className="mt-3 text-sm leading-7" style={{ color: t.sub }}>{open.desc}</p>}
            {open.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {open.tags.map((g) => <span key={g} className="text-xs rounded-full px-3 py-1" style={{ background: s.accent + "22", color: s.accent }}>{TAG_LABELS[g]}</span>)}
              </div>
            )}
            {s.orderEnabled && open.available && (
              <button
                onClick={() => { add(open.id); setOpen(null) }}
                className="mt-5 w-full rounded-2xl py-3.5 text-white font-bold"
                style={{ background: s.accent }}
              >
                إضافة للسلة
              </button>
            )}
            {!open.available && <div className="mt-5 text-center text-red-600 font-bold">غير متوفر حالياً</div>}
          </div>
        </Sheet>
      )}

      {/* السلة */}
      {cartOpen && (
        <Sheet onClose={() => setCartOpen(false)} bg={t.card} text={t.text}>
          <div className="p-5">
            <h3 className="text-xl font-extrabold mb-3">🛒 سلتي</h3>
            {cartLines.length === 0 && <p style={{ color: t.sub }}>السلة فاضية.</p>}
            <div className="flex flex-col gap-3">
              {cartLines.map(({ item, n }) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img src={art(item)} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate">{item.name}</div>
                    <div className="text-xs" style={{ color: t.sub }}>{fmtPrice(item.price * n, s.currency)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => add(item.id, -1)} className="h-8 w-8 rounded-full text-lg" style={{ border: `1px solid ${t.line}` }}>−</button>
                    <span className="w-5 text-center font-bold">{n}</span>
                    <button onClick={() => add(item.id, 1)} className="h-8 w-8 rounded-full text-lg" style={{ border: `1px solid ${t.line}` }}>+</button>
                  </div>
                </div>
              ))}
            </div>
            {cartLines.length > 0 && (
              <>
                <div className="flex justify-between font-extrabold text-lg mt-5 pt-3" style={{ borderTop: `1px solid ${t.line}` }}>
                  <span>المجموع</span>
                  <span style={{ color: s.accent }}>{fmtPrice(total, s.currency)}</span>
                </div>
                <button onClick={sendOrder} className="mt-4 w-full rounded-2xl py-3.5 text-white font-bold" style={{ background: "#16a34a" }}>
                  💬 أرسلي الطلب عبر واتساب
                </button>
                <button onClick={() => setCart({})} className="mt-2 w-full text-sm py-2" style={{ color: t.sub }}>تفريغ السلة</button>
              </>
            )}
          </div>
        </Sheet>
      )}
    </div>
  )
}

function Sheet({ children, onClose, bg, text }: { children: React.ReactNode; onClose: () => void; bg: string; text: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", k)
    document.body.style.overflow = "hidden"
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = "" }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center fade-in" style={{ background: "rgba(0,0,0,.55)" }} onClick={onClose}>
      <div className="sheet-up w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-t-3xl" style={{ background: bg, color: text }} onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex justify-center pt-2"><div className="h-1.5 w-10 rounded-full bg-black/25" /></div>
        {children}
      </div>
    </div>
  )
}
