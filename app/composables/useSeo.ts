export interface PageSeoInput {
  title?: string | null
  description?: string | null
  image?: string | null
}

const DEFAULT_TITLE = "Sarah McIntyre - Artist and Illustrator"
const DEFAULT_DESCRIPTION = "Explore Sarah's illustrated books, comics, and activity sheets."
const DEFAULT_OG_IMAGE = "/artist-mouse.jpg"

export function usePageSeo(getInput: () => PageSeoInput) {
  const title = () => getInput().title || DEFAULT_TITLE
  const description = () => getInput().description || DEFAULT_DESCRIPTION
  const image = () => getInput().image || DEFAULT_OG_IMAGE

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogImage: image,
  })
}
