import { useSyncExternalStore } from "react"
import { defaultMenu } from "./defaultMenu"
import type { Menu } from "./types"

// التخزين: localStorage بنفس المتصفح (للتجربة والتعديل السريع).
// لمنيو حقيقي تعدّلين عليه من جوال ويشوفه الزبائن: استبدلي load/save بقاعدة بيانات (مثلاً Supabase).
const KEY = "restaurant-menu:v1"

function load(): Menu {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultMenu
    const m = JSON.parse(raw) as Menu
    if (!m?.settings || !Array.isArray(m.categories) || !Array.isArray(m.items)) return defaultMenu
    return { ...m, settings: { ...defaultMenu.settings, ...m.settings } }
  } catch {
    return defaultMenu
  }
}

let current: Menu = load()
const subs = new Set<() => void>()

export function getMenu() {
  return current
}

export function setMenu(next: Menu) {
  current = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    alert("امتلأت مساحة التخزين بالمتصفح. صغّري الصور أو استعملي روابط للصور.")
  }
  subs.forEach((f) => f())
}

export function updateMenu(fn: (m: Menu) => Menu) {
  setMenu(fn(current))
}

export function resetMenu() {
  try { localStorage.removeItem(KEY) } catch { /* ignore */ }
  current = defaultMenu
  subs.forEach((f) => f())
}

export function useMenu(): Menu {
  return useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f) },
    () => current,
    () => defaultMenu,
  )
}

export const uid = (p = "i") => p + Math.random().toString(36).slice(2, 8)
