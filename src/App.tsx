import { useEffect, useState } from "react"
import MenuView from "./MenuView"
import Admin from "./Admin"
import QrPage from "./QrPage"
import { useMenu } from "./store"

const route = () => (location.hash.startsWith("#/admin") ? "admin" : location.hash.startsWith("#/qr") ? "qr" : "menu")

export default function App() {
  const [r, setR] = useState(route())
  const { settings } = useMenu()
  useEffect(() => {
    const f = () => { setR(route()); if (route() !== "menu") window.scrollTo(0, 0) }
    window.addEventListener("hashchange", f)
    return () => window.removeEventListener("hashchange", f)
  }, [])
  useEffect(() => { document.title = settings.name || "المنيو" }, [settings.name])
  // الروابط الداخلية للأقسام (#cat-x) ما تغيّر الصفحة
  return r === "admin" ? <Admin /> : r === "qr" ? <QrPage /> : <MenuView />
}
