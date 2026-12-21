<script setup lang="ts">
import type { EditorialFeatureImageSection } from "~~/types/content"
import { toParagraphs } from "~~/utils/paragraphs"

const props = defineProps<{
  section: EditorialFeatureImageSection
  priority?: boolean
}>()

const featurePositionClasses: Record<NonNullable<EditorialFeatureImageSection["textPosition"]>, string> = {
  "top-left": "left-4 top-4 md:left-8 md:top-8",
  "top-right": "right-4 top-4 md:right-8 md:top-8",
  "bottom-left": "bottom-8 left-2 md:bottom-8 md:left-8",
  "bottom-right": "bottom-8 right-2 md:bottom-8 md:right-8",
}

const { imageAttrs } = useSanityImage()
const imgAttrs = computed(() => imageAttrs(props.section.image, { widths: [768, 1280, 1920], sizes: "100vw" }))

function getFeatureTextPosition(section: EditorialFeatureImageSection) {
  return featurePositionClasses[section.textPosition || "bottom-left"]
}

</script>

<template>
  <section class="relative overflow-hidden">
    <img
      class="h-[26rem] w-full object-cover md:h-[34rem] lg:h-[48rem]"
      v-bind="imgAttrs"
      :alt="props.section.image.alt"
      :loading="props.priority ? 'eager' : 'lazy'"
      :fetchpriority="props.priority ? 'high' : undefined"
    />
    <div class="absolute inset-0" />

    <div
      class="absolute max-w-72 md:max-w-sm bg-jw_red p-3 text-jw_blue md:p-6"
      :class="getFeatureTextPosition(props.section)"
    >
      <p v-if="props.section.overline" class="text-xs uppercase">
        {{ props.section.overline }}
      </p>
      <h2 v-if="props.section.title"  class="mt-2 text-md md:text-2xl">
        {{ props.section.title }}
      </h2>
      <div v-if="props.section.text && toParagraphs(props.section.text).length" class="mt-3 space-y-2 text-sm leading-6">
        <p v-for="(paragraph, index) in toParagraphs(props.section.text)" :key="index">
          {{ paragraph }}
        </p>
      </div>
    </div>

    <ImageCredit :credit="props.section.image.photographerCredit || props.section.credit" />
  </section>
</template>
