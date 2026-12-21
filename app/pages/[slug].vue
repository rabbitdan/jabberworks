<script setup lang="ts">
import type { EditorialPage } from "~~/types/content"

const { $sanity } = useNuxtApp()
const route = useRoute()
const slug = route.params.slug as string

const { data: page } = await useAsyncData<EditorialPage | null>(`editorial-${slug}`, () =>
  $sanity.fetch<EditorialPage | null>(`
    *[_type == "editorialPage" && slug.current == $slug][0] {
      "hero": hero {
        eyebrow,
        title,
        intro,
        paragraphs[_type == "block"] {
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
        }
      },
      "sections": sections[] {
        "id": _key,
        "_type": select(
          _type == "editorialTextImageSection" => "textImage",
          _type == "editorialFeatureImageSection" => "featureImage",
          _type == "editorialCalloutSection" => "callout",
          _type == "editorialTwoColumnSection" => "twoColumn",
          _type == "editorialSplitStackSection" => "splitStack"
        ),
        eyebrow,
        title,
        overline,
        credit,
        textPosition,
        creditPosition,
        imageSide,
        imageWidth,
        textWidth,
        "paragraphs": paragraphs[_type == "block"] {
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
        "text": pt::text(text),
        "image": image {
          "src": asset->url,
          alt,
          photographerCredit,
          "sanityImage": @
        },
        "primaryImage": primaryImage {
          "src": asset->url,
          alt,
          photographerCredit,
          "sanityImage": @
        },
        "secondaryImage": secondaryImage {
          "src": asset->url,
          alt,
          photographerCredit,
          "sanityImage": @
        },
        "left": left {
          title,
          "paragraphs": paragraphs[_type == "block"] {
            "_type": _type,
            "markDefs": markDefs[_type == "link"] { "_key": _key, "href": href, "blank": external },
            "spans": children[] {
              "text": text,
              "strong": "strong" in marks,
              "marks": marks
            }
          },
          youtube
        },
        "right": right {
          title,
          "paragraphs": paragraphs[_type == "block"] {
            "_type": _type,
            "markDefs": markDefs[_type == "link"] { "_key": _key, "href": href, "blank": external },
            "spans": children[] {
              "text": text,
              "strong": "strong" in marks,
              "marks": marks
            }
          },
          youtube
        }
      },
      "comics": comics[]-> {
        "_type": "comic",
        "slug": slug.current,
        title,
        "thumbnail": thumbnail[0] {
          "src": coalesce(asset->url, url),
          "alt": alt,
          width,
          height,
          "sanityImage": select(defined(asset) => @)
        },
        "blurb": pt::text(blurb),
        ctaLabel,
        "panels": panels[] {
          "src": coalesce(asset->url, url),
          "alt": alt
        }
      },
      seoTitle,
      seoDescription,
      "ogImage": ogImage { url, alt }
    }
  `, { slug })
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: "Page not found" })
}

usePageSeo(() => ({
  title: page.value?.seoTitle || page.value?.hero?.title,
  description: page.value?.seoDescription,
  image: page.value?.ogImage?.url,
}))

useJsonLd((_, home) => (slug === "about" ? sarahPerson(home) : null))
</script>

<template>
  <EditorialPageTemplate :page="page!" />
</template>
