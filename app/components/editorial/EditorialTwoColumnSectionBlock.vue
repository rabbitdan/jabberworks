<script setup lang="ts">
import type { EditorialTwoColumnSection } from "~~/types/content"

const props = defineProps<{
  section: EditorialTwoColumnSection
}>()

function extractVideoId(url: string): string | null {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]+)/)
  return match?.[1] ?? null
}

function resolveColumn(column: EditorialTwoColumnSection["left"]) {
  const youtube = "youtube" in column ? column.youtube : null
  return {
    title: column.title,
    videoId: youtube ? extractVideoId(youtube.url) : null,
    youtubeTitle: column.title || youtube?.title,
    paragraphs: "paragraphs" in column ? column.paragraphs : [],
  }
}

const left = computed(() => resolveColumn(props.section.left))
const right = computed(() => resolveColumn(props.section.right))
</script>

<template>
  <section class="py-8 md:py-10">
    <div class="mt-4 grid gap-8 md:grid-cols-2 md:gap-10">
      <div class="flex flex-col justify-center">
        <h2 v-if="left.title" class="text-2xl">{{ left.title }}</h2>
        <YouTubeEmbed
          v-if="left.videoId"
          :video-id="left.videoId"
          :title="left.youtubeTitle"
          :show-heading="false"
          :class="left.title ? 'mt-4 w-full [&>div]:rounded-none' : 'w-full [&>div]:rounded-none'"
        />
        <div v-else :class="left.title ? 'mt-4 space-y-4 text-base' : 'space-y-4 text-base'">
          <RichParagraphs :paragraphs="left.paragraphs" />
        </div>
      </div>

      <div class="flex flex-col justify-center">
        <h2 v-if="right.title" class="text-2xl">{{ right.title }}</h2>
        <YouTubeEmbed
          v-if="right.videoId"
          :video-id="right.videoId"
          :title="right.youtubeTitle"
          :show-heading="false"
          :class="right.title ? 'mt-4 w-full [&>div]:rounded-none' : 'w-full [&>div]:rounded-none'"
        />
        <div v-else :class="right.title ? 'mt-4 space-y-4 text-base' : 'space-y-4 text-base'">
          <RichParagraphs :paragraphs="right.paragraphs" />
        </div>
      </div>
    </div>
  </section>
</template>