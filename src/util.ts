// رسم بديل للصنف بدون صورة: بطاقة متدرجة مع إيموجي
export function placeholderArt(emoji: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}" stop-opacity=".25"/><stop offset="1" stop-color="${accent}" stop-opacity=".08"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><text x="100" y="125" font-size="86" text-anchor="middle">${emoji}</text></svg>`
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg)
}

export function fmtPrice(n: number, currency: string) {
  return `\u200F${Number(n).toLocaleString("en")} ${currency}\u200F`
}

// ضغط الصورة المرفوعة إلى WebP صغير قبل حفظها بالمتصفح
export function compressImage(file: File, maxSide = 900, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, maxSide / Math.max(img.width, img.height))
      const c = document.createElement("canvas")
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL("image/webp", quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")) }
    img.src = url
  })
}

export function cleanPhone(s: string) {
  return s.replace(/[^\d]/g, "")
}
