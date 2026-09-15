<script setup lang="ts">
const props = defineProps<{
  value: {
    videoId: string
    title?: string
  }
  index: number
  isInline: boolean
  renderNode: unknown
}>()
</script>

<template>
  <YouTubeEmbed :video-id="value.videoId" :title="value.title" class="my-8" />
</template>
