<script setup lang="ts">
import type { Book } from "~~/types/content"
import { firstParagraph } from "~~/utils/paragraphs"
const { $sanity } = useNuxtApp()

const route = useRoute()
const slug = String(route.params.slug)

const { data: book } = await useAsyncData<Book | null>(
  `book-${slug}`,
  () => $sanity.fetch<Book | null>(`
    *[_type == "book" && slug.current == $slug][0] {
      _type,
      "slug": slug.current,
      title,
      "cover": {
        "src": cover.asset->url,
        "alt": cover.alt,
        "sanityImage": cover
      },
      "backgroundTileUrl": backgroundTile.asset->url,
      "blurb": pt::text(blurb),
      "description": pt::text(description),
      buyLinks[] {
        url,
        linkText
      },
      activitySheets[] {
        "thumb": {
          "src": thumb.asset->url,
          "alt": thumb.alt,
          "sanityImage": thumb
        },
        "pdfUrl": pdfUrl.asset->url,
        title,
        linkText
      },
      youtube {
        videoId,
        title
      },
      videos[] {
        url,
        heading,
        "text": pt::text(text)
      },
      miscPanel {
        heading,
        "text": pt::text(text)
      },
      pageLink,
      seoTitle,
      seoDescription,
      "ogImage": ogImage { url, alt }
    }
  `, { slug })
)

if (!book.value) {
  throw createError({ statusCode: 404, statusMessage: "Book not found" })
}

usePageSeo(() => ({
  title: book.value?.seoTitle || book.value?.title || "Book",
  description: book.value?.seoDescription || firstParagraph(book.value?.description ?? book.value?.blurb),
  image: book.value?.ogImage?.url || book.value?.cover.src,
}))

useJsonLd((url) => ({
  "@type": "Book",
  name: book.value?.title,
  url,
  image: book.value?.ogImage?.url || book.value?.cover.src,
  description: book.value?.seoDescription || firstParagraph(book.value?.description ?? book.value?.blurb),
  illustrator: { "@type": "Person", name: "Sarah McIntyre" },
}))
</script>

<template>
  <BookPageTemplate :book="book!" />
</template>
