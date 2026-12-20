// Regex, not a parser: legacy LJ/WordPress HTML is flat and consistent enough.
// shortcut: a ">" inside an unquoted attribute value would split a tag early; upgrade to a real parser if that shows up.
const TAG_BODY = `(?:"[^"]*"|'[^']*'|[^>"'])*`
const IMG_RE = new RegExp(`<img(?=[\\s/>])${TAG_BODY}>`, 'gi')
const LINK_RE = new RegExp(`(<a(?=[\\s>])${TAG_BODY}>)([\\s\\S]*?)(</a>)`, 'gi')
const IFRAME_RE = new RegExp(`<iframe(?=[\\s>])${TAG_BODY}>`, 'gi')
const ATTR_RE = /\s([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g
const FILENAME_RE = /^\S+\.(?:jpe?g|png|gif|webp|bmp|svg)$/i

function findAttr(tag: string, name: string) {
  return [...tag.matchAll(ATTR_RE)].find(m => m[1]!.toLowerCase() === name)
}

function getAttr(tag: string, name: string): string | undefined {
  const m = findAttr(tag, name)
  return m && (m[2] ?? m[3] ?? m[4] ?? '')
}

function setAttr(tag: string, name: string, value: string): string {
  const m = findAttr(tag, name)
  const attr = ` ${name}="${value}"`
  if (!m) return tag.replace(/^<\w+/, open => open + attr)
  return tag.slice(0, m.index) + attr + tag.slice(m.index + m[0].length)
}

function fixImageAlt(img: string): string {
  const alt = getAttr(img, 'alt')
  return alt === undefined || FILENAME_RE.test(alt.trim()) ? setAttr(img, 'alt', '') : img
}

function nameImageLink(open: string, inner: string, close: string): string {
  const imgs = inner.match(IMG_RE) ?? []
  const imageOnly = imgs.length > 0 && inner.replace(IMG_RE, '').trim() === ''
  if (!imageOnly || imgs.some(img => getAttr(img, 'alt')?.trim())) return open + inner + close

  let host: string
  try {
    host = new URL(getAttr(open, 'href') ?? '').hostname.replace(/^www\./, '')
  } catch {
    return open + inner + close
  }
  if (!host) return open + inner + close

  let first = true
  const named = inner.replace(IMG_RE, img => {
    if (!first) return img
    first = false
    return setAttr(img, 'alt', `Link to ${host}`)
  })
  return open + named + close
}

export function cleanBodyHtml(html: string): string {
  return html
    .replace(/\\r\\n/g, '\n')
    .replace(/\\r/g, '')
    .replace(/(?:<p>\s*)+(?=<p[\s>])/gi, '')
    .replace(/<\/p>(?:\s*<\/p>)+/gi, '</p>')
    .replace(IMG_RE, fixImageAlt)
    .replace(LINK_RE, (_, open, inner, close) => nameImageLink(open, inner, close))
    .replace(IFRAME_RE, iframe => getAttr(iframe, 'title')?.trim() ? iframe : setAttr(iframe, 'title', 'Embedded video'))
}
