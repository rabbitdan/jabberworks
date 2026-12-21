import { createImageUrlBuilder } from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url'

const builder = createImageUrlBuilder({
  projectId: 'es2dovdw',
  dataset: 'production',
})

type ImageLike = { src: string; sanityImage?: unknown; width?: number; height?: number }
type ImageAttrsOptions = { widths: number[]; sizes?: string }

// Asset refs look like image-<hash>-<w>x<h>-<ext>, so the size needs no extra GROQ.
// Applies crop, since urlFor crops the output.
function intrinsicSize(source: any): { w: number; h: number } | null {
  const ref = source?.asset?._ref ?? source?.asset?._id ?? source?._ref ?? source?._id
  const m = typeof ref === 'string' ? /^image-[a-f\d]+-(\d+)x(\d+)-\w+$/.exec(ref) : null
  if (!m) return null
  const c = source.crop
  return {
    w: Number(m[1]) * (c ? 1 - c.left - c.right : 1),
    h: Number(m[2]) * (c ? 1 - c.top - c.bottom : 1),
  }
}

export function useSanityImage() {
  function urlFor(source: SanityImageSource) {
    return builder.image(source).auto('format')
  }

  // Attrs to v-bind onto an <img>: Sanity images get resized srcset URLs; R2 and static
  // images pass src through. width/height only reserve space, so CSS sizing is unchanged.
  function imageAttrs(image: ImageLike, { widths, sizes }: ImageAttrsOptions) {
    if (!image.sanityImage) return { src: image.src, width: image.width, height: image.height }

    const size = intrinsicSize(image.sanityImage)
    // Sanity doesn't upscale, so don't advertise widths larger than the original.
    const ws = [...new Set(widths.map(w => (size ? Math.min(w, Math.round(size.w)) : w)))].sort((a, b) => a - b)
    const max = ws[ws.length - 1]!
    const url = (w: number) => urlFor(image.sanityImage as SanityImageSource).width(w).url()

    return {
      src: url(max),
      srcset: ws.length > 1 ? ws.map(w => `${url(w)} ${w}w`).join(', ') : undefined,
      sizes: ws.length > 1 ? sizes : undefined,
      width: max,
      height: size ? Math.round((max * size.h) / size.w) : undefined,
    }
  }

  return { urlFor, imageAttrs }
}
