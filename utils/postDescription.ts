const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…",
}

// Plain-text snippet from legacy bodyHtml, or Portable Text blocks if there is no bodyHtml. Nulls allowed.
export function postDescription(
  bodyHtml?: string | null,
  body?: unknown[] | null,
  max = 155
): string {
  const source = bodyHtml?.trim()
    ? bodyHtml
    : (body ?? [])
        .map((b: any) => (b?._type === "block" ? (b.children ?? []).map((c: any) => c?.text ?? "").join("") : ""))
        .join(" ")

  const text = source
    .replace(/\\r\\n/g, " ") // literal backslash sequences from the LJ import
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(\d{1,7});/g, (m, n) => (Number(n) <= 0x10ffff ? String.fromCodePoint(Number(n)) : m))
    .replace(/&(\w+);/g, (m, name) => ENTITIES[name] ?? m)
    .replace(/\s+/g, " ")
    .trim()

  if (text.length <= max) return text
  const cut = text.slice(0, max + 1)
  const space = cut.lastIndexOf(" ")
  return cut.slice(0, space > 0 ? space : max).replace(/[\s,;:.-]+$/, "") + "…"
}
