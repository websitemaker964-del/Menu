export type Tag = "new" | "spicy" | "veg" | "popular"

export interface Settings {
  name: string
  tagline: string
  logo: string // رابط أو data URL
  cover: string
  currency: string
  accent: string // #RRGGBB
  theme: "light" | "dark"
  phone: string
  whatsapp: string // بصيغة دولية بدون + مثل 9647701234567
  instagram: string
  address: string
  hours: string
  orderEnabled: boolean // زر سلة + إرسال الطلب واتساب
  pin: string // رقم سري بسيط لصفحة التعديل
}

export interface Category {
  id: string
  name: string
  nameEn?: string
  emoji: string
}

export interface Item {
  id: string
  categoryId: string
  name: string
  nameEn?: string
  desc: string
  price: number
  oldPrice?: number
  image?: string
  emoji?: string
  tags: Tag[]
  available: boolean
}

export interface Menu {
  settings: Settings
  categories: Category[]
  items: Item[]
}

export const TAG_LABELS: Record<Tag, string> = {
  new: "جديد",
  spicy: "حار 🌶️",
  veg: "نباتي 🌿",
  popular: "الأكثر طلباً ⭐",
}
