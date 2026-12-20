<script setup lang="ts">
import type { NuxtError } from "#app"

const props = defineProps<{ error: NuxtError }>()

const { $sanity } = useNuxtApp()
const { urlFor } = useSanityImage()

type NotFoundPageData = {
  heading?: string
  text?: string
  image?: { alt?: string; sanityImage?: unknown }
}

const isNotFound = computed(() => props.error.statusCode === 404)

const { data: page } = await useAsyncData("notFoundPage", () =>
  $sanity.fetch<NotFoundPageData | null>(`
    *[_type == "notFoundPage"][0] {
      heading,
      text,
      "image": image { alt, "sanityImage": @ }
    }
  `)
)

const heading = computed(() => (isNotFound.value ? page.value?.heading || "Page not found" : "Something went wrong"))
const text = computed(() => (isNotFound.value ? page.value?.text || "Sorry, we couldn’t find that page." : ""))
const imageSrc = computed(() =>
  isNotFound.value && page.value?.image?.sanityImage
    ? urlFor(page.value.image.sanityImage as Parameters<typeof urlFor>[0]).width(800).url()
    : undefined
)

usePageSeo(() => ({ title: heading.value }))
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:underline"
    >Skip to main content</a>
    <TheHeader />
    <main id="main-content" tabindex="-1" class="container mx-auto flex flex-1 flex-col items-center px-6 py-16 text-center sm:py-20">
      <img v-if="imageSrc" :src="imageSrc" :alt="page?.image?.alt ?? ''" class="mb-8 w-full max-w-md" />
      <h1 class="text-4xl md:text-6xl">{{ heading }}</h1>
      <p v-if="text" class="mt-4 text-base leading-7">{{ text }}</p>
      <a href="/" class="mt-8 underline">Back to the homepage</a>
    </main>
    <TheFooter />
  </div>
</template>
