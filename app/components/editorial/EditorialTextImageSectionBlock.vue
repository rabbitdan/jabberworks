<script setup lang="ts">
import type { EditorialTextImageSection } from "~~/types/content"
import type { SanityImageSource } from '@sanity/image-url'

const props = defineProps<{
  section: EditorialTextImageSection
  headingLevel?: "h1" | "h2"
  priority?: boolean
}>()

const { urlFor } = useSanityImage()
const imageSrc = computed(() =>
  props.section.image.sanityImage
    ? urlFor(props.section.image.sanityImage as SanityImageSource).auto('format').url()
    : props.section.image.src
)

const splitWidthClasses: Record<NonNullable<EditorialTextImageSection["imageWidth"]>, string> = {
  sm: "md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]",
  md: "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
  lg: "md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]",
}

const splitTextWidthClasses: Record<NonNullable<EditorialTextImageSection["textWidth"]>, string> = {
  sm: "max-w-xl",
  md: "max-w-2xl",
  lg: "max-w-3xl",
}

function getSplitClasses(section: EditorialTextImageSection) {
  const imageWidth = section.imageWidth || "md"
  return splitWidthClasses[imageWidth]
}

function getTextClasses(section: EditorialTextImageSection) {
  const textWidth = section.textWidth || "md"
  return splitTextWidthClasses[textWidth]
}
</script>

<template>
  <section
    class="grid gap-8 md:items-center"
    :class="[
      getSplitClasses(props.section),
      props.section.imageSide === 'left' ? 'md:[&>*:first-child]:order-2 md:[&>*:last-child]:order-1' : '',
    ]"
  >
    <div>
      <div class="relative overflow-hidden">
        <img
          class="h-full w-full object-cover"
          :src="imageSrc"
          :alt="props.section.image.alt"
          :loading="props.priority ? 'eager' : 'lazy'"
          :fetchpriority="props.priority ? 'high' : undefined"
        />
        <ImageCredit :credit="props.section.image.photographerCredit" />
      </div>
    </div>

    <div :class="getTextClasses(props.section)">
      <p v-if="props.section.eyebrow" class="text-sm uppercase">
        {{ props.section.eyebrow }}
      </p>
      <component :is="props.headingLevel ?? 'h2'" v-if="props.section.title" class="mt-3 text-3xl">
        {{ props.section.title }}
      </component>
      <div class="mt-4 space-y-4 text-base leading-7">
        <RichParagraphs :paragraphs="props.section.paragraphs" />
      </div>
    </div>
  </section>
</template>
