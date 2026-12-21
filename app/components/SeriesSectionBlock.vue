<script setup lang="ts">
import type { BookSeriesSection, Book } from "~~/types/content"
const props = defineProps<{
  section: BookSeriesSection
  featuredBooks: Book[]
  loopIndex: number
}>()

const shouldReverseLayout = computed(() => props.loopIndex % 2 === 1)

const { imageAttrs } = useSanityImage()
const coverAttrs = computed(() =>
  imageAttrs(props.section.cover, { widths: [400, 800], sizes: "(min-width: 1024px) 384px, 320px" })
)

// thumbnailCharacter.height is a Tailwind class, so pass only src + sanityImage
const thumbnailCharacterAttrs = computed(() => {
  const { src, sanityImage } = props.section.thumbnailCharacter
  return imageAttrs({ src, sanityImage }, { widths: [600] })
})
</script>

<template>
  <section :id="section.id">
    <hr class="my-20 lg:my-32 border-t border-black" />

    <div class="grid grid-cols-12 gap-8 md:items-stretch">
      <div
          v-if="section.cover"
          class="col-span-12 md:col-span-5 lg:col-span-4"
          :class="shouldReverseLayout ? 'md:order-2' : 'md:order-1'"
      >
        <component :is="section.cover.url ? 'NuxtLink' : 'div'" class="cover flex justify-center" :to="section.cover.url || undefined">
          <img
              class="object-contain w-full max-w-80 lg:max-w-96 xl:max-w-full"
              v-bind="coverAttrs"
              :alt="section.cover.alt || section.title"
              loading="lazy"
          />
        </component>
      </div>

      <div
          class="series-content flex flex-col col-span-12 md:col-span-7 lg:col-span-8 justify-between h-full min-w-0"
          :class="shouldReverseLayout ? 'md:order-1' : 'md:order-2'"
      >
        <div class="text">
          <h2 class="block mb-2 pb-2 border-b border-black text-3xl">{{ section.title }}</h2>
          <div v-if="section.blurb?.length" class="mt-2 space-y-3 opacity-85">
            <RichParagraphs :paragraphs="section.blurb" />
          </div>
        </div>

        <div class="flex flex-col sm:flex-row items-end justify-between pt-4">
          <img
              class="w-auto object-cover"
              :class="section.thumbnailCharacter.height ?? 'h-36'"
              v-bind="thumbnailCharacterAttrs"
              :alt="section.thumbnailCharacter.alt || section.title"
              loading="lazy"
          />

          <div v-if="section.cta">
            <NuxtLink
                class="inline-flex items-center mt-6 sm:mt-0 px-6 pt-4 pb-3 font-heading text-xl rounded-full border-4 text-jw_red bg-jw_blue border-jw_red border-dashed color-jw_blue hover:bg-jw_red hover:border-jw_blue hover:text-jw_blue"
                :to="section.cta.url"
            >
              {{ section.cta.text }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>

    <BookGrid :books="featuredBooks" />
  </section>
</template>
