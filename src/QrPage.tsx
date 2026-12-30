import { useEffect, useRef } from "react"
import QRCode from "qrcode"
import { useMenu } from "./store"

export default function QrPage() {
  const { settings: s } = useMenu()
  const ref = useRef<HTMLCanvasElement>(null)
  const url = window.location.origin + window.location.pathname
  useEffect(() => {
    if (ref.current) QRCode.toCanvas(ref.current, url, { width: 280, margin: 1, color: { dark: "#1c1917", light: "#ffffff" } })
  }, [url])
  return (
    <div dir="rtl" className="min-h-dvh bg-stone-100 flex flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="bg-white rounded-3xl shadow p-8 flex flex-col items-center gap-3" style={{ borderTop: `8px solid ${s.accent}` }}>
        <div className="text-2xl font-extrabold">{s.name}</div>
        <canvas ref={ref} />
        <div className="font-bold">امسحي الباركود لعرض المنيو 📱</div>
        <div className="text-xs text-stone-400" dir="ltr">{url}</div>
      </div>
      <div className="flex gap-2 no-print">
        <button className="rounded-full bg-stone-900 text-white px-5 py-2 text-sm font-bold" onClick={() => window.print()}>🖨️ طباعة</button>
        <a href="#/admin" className="rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-bold">رجوع</a>
      </div>
      <p className="text-xs text-stone-400 no-print max-w-xs">الباركود يشير لعنوان الصفحة الحالي. بعد ما ترفعين الموقع على دومين حقيقي، افتحي هذي الصفحة من الدومين نفسه وأعيدي الطباعة.</p>
    </div>
  )
}
