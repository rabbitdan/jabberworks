<script setup lang="ts">
const props = defineProps<{
  videoId?: string
  url?: string
  title?: string
  showHeading?: boolean
}>()

function parseYouTubeId(url: string): string | null {
  try {
    const u = new URL(url)
    if (u.hostname.includes("youtu.be")) return u.pathname.replace("/", "") || null
    if (u.searchParams.get("v")) return u.searchParams.get("v")
    const parts = u.pathname.split("/").filter(Boolean)
    const embedIndex = parts.indexOf("embed")
    if (embedIndex >= 0 && parts[embedIndex + 1]) return parts[embedIndex + 1]
    return null
  } catch {
    return null
  }
}

const videoId = computed(() => props.videoId ?? (props.url ? parseYouTubeId(props.url) : null) ?? null)

const embedSrc = computed(() => {
  if (!videoId.value) return null
  const base = `https://www.youtube-nocookie.com/embed/${videoId.value}`
  // modestbranding etc is optional; keep minimal
  return `${base}?rel=0`
})

// Facade: the player loads ~hundreds of KB of JS/CSS, so only mount the iframe on click.
const playing = ref(false)
const thumbnailSrc = computed(() => `https://i.ytimg.com/vi/${videoId.value}/hqdefault.jpg`)
</script>

<template>
  <section v-if="embedSrc" :class="props.showHeading === false ? '' : 'mt-8'">
    <h2 v-if="props.showHeading !== false" class="text-xl font-semibold">Video</h2>
    <div :class="props.showHeading === false ? 'aspect-video w-full overflow-hidden bg-black/5' : 'mt-3 aspect-video w-full overflow-hidden rounded-2xl bg-black/5'">
      <iframe
          v-if="playing"
          class="h-full w-full"
          :src="`${embedSrc}&autoplay=1`"
          :title="title || 'YouTube video'"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
      />
      <button
          v-else
          type="button"
          class="group relative block h-full w-full"
          :aria-label="`Play video: ${title || 'YouTube video'}`"
          @click="playing = true"
      >
        <img
            class="h-full w-full object-cover"
            :src="thumbnailSrc"
            alt=""
            width="480"
            height="360"
            loading="lazy"
        />
        <span
            class="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-dashed border-jw_red bg-jw_blue text-jw_red group-hover:bg-jw_red group-hover:text-jw_blue"
            aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" class="ml-1 h-7 w-7 fill-current"><path d="M8 5v14l11-7z" /></svg>
        </span>
      </button>
    </div>
  </section>

  <section v-else :class="props.showHeading === false ? '' : 'mt-8'">
    <h2 v-if="props.showHeading !== false" class="text-xl font-semibold">Video</h2>
    <p class="mt-2 text-sm opacity-80">
      Video link is invalid or missing a YouTube id.
      <a v-if="url" class="underline" :href="url" target="_blank" rel="noreferrer">Open video</a>
    </p>
  </section>
</template>
