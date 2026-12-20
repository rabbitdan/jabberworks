<script setup lang="ts">
import type { HomePage } from "~~/types/content"
const { $sanity } = useNuxtApp()

const { data: page } = await useAsyncData<HomePage>('homepage', () =>
  $sanity.fetch(`
    *[_type == "homepage"][0] {
      "hero": hero {
        "id": "hero",
        "_type": "textImage",
        eyebrow,
        title,
        "paragraphs": paragraphs[_type == "block"] {
          "_type": _type,
          "markDefs": markDefs[_type == "link"] { "_key": _key, "href": href, "blank": blank },
          "spans": children[] {
            "text": text,
            "strong": "strong" in marks,
            "marks": marks
          }
        },
        "image": image {
          "src": asset->url,
          alt,
          photographerCredit,
          "sanityImage": @
        },
        imageSide,
        imageWidth,
        textWidth
      },
      "seriesSections": seriesSections[]-> {
        _type,
        "id": _id,
        title,
        "blurb": blurb[_type == "block"] {
          "_type": _type,
          "style": style,
          "listItem": listItem,
          "markDefs": markDefs[_type == "link"] { "_key": _key, "href": href, "blank": external },
          "spans": children[] {
            "text": text,
            "strong": "strong" in marks,
            "em": "em" in marks,
            "marks": marks
          }
        },
        "cover": {
          "src": cover.asset->url,
          "alt": cover.alt,
          "url": cover.linkUrl,
          "sanityImage": cover
        },
        "thumbnailCharacter": {
          "src": thumbnailCharacter.asset->url,
          "alt": thumbnailCharacter.alt,
          "height": thumbnailCharacter.height,
          "sanityImage": thumbnailCharacter
        },
        cta,
        "featuredBooks": featuredBooks[]-> {
          _type,
          "slug": slug.current,
          title,
          "cover": {
            "src": cover.asset->url,
            "alt": cover.alt,
            "sanityImage": cover
          },
          pageLink
        }
      },
      seoTitle,
      seoDescription,
      "ogImage": ogImage { url, alt }
    }
  `)
)

usePageSeo(() => ({
  title: page.value?.seoTitle || "Sarah McIntyre - Artist and Illustrator",
  description: page.value?.seoDescription || "Explore Sarah's illustrated books and download activity sheets.",
  image: page.value?.ogImage?.url,
}))

useJsonLd((_, home) => sarahPerson(home))
</script>

<template>
    <div class="container">
      <!-- Hero -->
      <EditorialTextImageSectionBlock
        v-if="page?.hero"
        :section="page.hero"
        heading-level="h1"
        priority
        class="mt-10"
      />
    </div>

    <!-- Series blocks -->
    <div class="container">
      <SeriesSectionBlock
          v-for="(section, index) in (page?.seriesSections ?? [])"
          :key="section.id"
          :section="section"
          :featured-books="section.featuredBooks"
          :loop-index="index"
      />
    </div>
</template>
