export interface PageSeoInput {
  title?: string | null
  description?: string | null
  image?: string | null
  type?: "website" | "article"
}

const SITE_NAME = "Sarah McIntyre"
const DEFAULT_TITLE = "Sarah McIntyre - Artist and Illustrator"
const DEFAULT_DESCRIPTION = "Explore Sarah's illustrated books, comics, and activity sheets."
const DEFAULT_OG_IMAGE = "/artist-mouse.jpg"

export function useCanonicalUrl() {
  const route = useRoute()
  return withSiteUrl(computed(() => route.path))
}

export function usePageSeo(getInput: () => PageSeoInput) {
  const isErrorPage = !!useError().value
  const canonical = useCanonicalUrl()
  const defaultImage = withSiteUrl(DEFAULT_OG_IMAGE)

  const ogTitle = () => getInput().title || DEFAULT_TITLE
  const title = () => (ogTitle().includes(SITE_NAME) ? ogTitle() : `${ogTitle()} | ${SITE_NAME}`)
  const description = () => getInput().description || DEFAULT_DESCRIPTION
  // Page images are already absolute URLs; only the default is relative. `.bin` URLs aren't usable images.
  const image = () => {
    const url = getInput().image
    return url && !/\.bin(\?.*)?$/.test(url) ? url : defaultImage.value
  }

  useSeoMeta({
    title,
    description,
    ogTitle,
    ogDescription: description,
    ogImage: image,
    ogType: () => getInput().type || "website",
    ogSiteName: SITE_NAME,
    ogUrl: () => (isErrorPage ? undefined : canonical.value),
    twitterCard: "summary_large_image",
  })

  if (!isErrorPage) useHead({ link: [{ rel: "canonical", href: () => canonical.value }] })
}
