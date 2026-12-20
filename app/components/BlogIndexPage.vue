<script setup lang="ts">
import { onMounted, onUnmounted } from "vue"
import type { BlogPostSummary } from '~/composables/useBlogPosts'
import { FEATURED_IMAGE_PROJECTION } from '~/composables/useBlogPosts'
import { tagSlug } from '~~/utils/tagSlug'

const props = defineProps<{ page: number }>()

const { $sanity } = useNuxtApp()
const { featuredImageUrl, featuredImageAlt, formatDate, postTitle } = useBlogPosts()

const PAGE_SIZE = 12

// Page 1 is the hero plus a full grid; later pages continue after the hero.
const start = props.page === 1 ? 0 : 1 + (props.page - 1) * PAGE_SIZE
const end = props.page === 1 ? PAGE_SIZE + 1 : start + PAGE_SIZE

const { data } = await useAsyncData(`blog-index-${props.page}`, () =>
  $sanity.fetch<{ posts: BlogPostSummary[]; total: number; years: string[]; tags: string[] }>(`{
    "posts": *[_type == "blogPost"] | order(publishedAt desc, _id asc)[$start...$end] {
      "slug": slug.current,
      title,
      publishedAt,
      excerpt,
      tags,
      ${FEATURED_IMAGE_PROJECTION}
    },
    "total": count(*[_type == "blogPost"]),
    "years": array::unique(*[_type == "blogPost" && defined(publishedAt)] { "y": string::split(publishedAt, "-")[0] }.y),
    "tags": array::unique(*[_type == "blogPost" && defined(tags)].tags[])
  }`, { start, end })
)

// The hero isn't in the grid, so it doesn't count towards the pages.
const totalPages = Math.ceil(((data.value?.total ?? 0) - 1) / PAGE_SIZE)

if (props.page > 1 && props.page > totalPages) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const availableYears = computed(() => (data.value?.years ?? []).map(Number).sort((a, b) => b - a))

const availableTags = computed(() => [...new Map((data.value?.tags ?? []).map(t => [tagSlug(t), t])).values()].sort((a, b) => a.localeCompare(b)))

const heroPost = computed(() => (props.page === 1 ? data.value?.posts[0] : null) ?? null)

const heroExcerpt = computed(() => {
  const text = (heroPost.value?.excerpt ?? '').trim()
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length <= 50) return text
  return words.slice(0, 50).join(' ') + '…'
})

const gridPosts = computed(() => (props.page === 1 ? data.value?.posts.slice(1) : data.value?.posts) ?? [])

usePageSeo(() => ({
  title: props.page === 1 ? 'Blog' : `Blog - Page ${props.page}`,
  description: 'Read the latest posts from the Jabberworks blog.',
}))

const yearDetails = ref<HTMLDetailsElement | null>(null)
const tagsDetails = ref<HTMLDetailsElement | null>(null)

function handleClickOutside(event: MouseEvent) {
  const target = event.target as Node
  if (yearDetails.value && !yearDetails.value.contains(target)) {
    yearDetails.value.open = false
  }
  if (tagsDetails.value && !tagsDetails.value.contains(target)) {
    tagsDetails.value.open = false
  }
}

onMounted(() => document.addEventListener("click", handleClickOutside))
onUnmounted(() => document.removeEventListener("click", handleClickOutside))
</script>

<template>
  <div class="container">
    <section class="content">
      <div class="flex items-center gap-6 border-b border-black py-8">
        <h1 class="font-heading text-4xl">Blog</h1>
      </div>

      <div class="relative mt-4 grid grid-cols-2 gap-3">
        <details ref="yearDetails" class="relative bg-jw_blue col-span-2 sm:col-span-1">
          <summary class="flex cursor-pointer select-none list-none items-center justify-between px-3 py-2 font-heading [&::-webkit-details-marker]:hidden">
            Year
            <svg class="size-5 shrink-0 text-jw_red transition-transform [[open]_&]:rotate-180" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3">
              <path d="M4 12l12 10 12-10"/>
            </svg>
          </summary>
          <div class="flex flex-wrap gap-2.5 border border-t-0 bg-jw_blue p-3 shadow-md sm:absolute sm:left-0 sm:right-0 sm:top-full sm:z-10">
            <NuxtLink
              to="/blog"
              class="cursor-pointer rounded-full px-3 py-2 bg-white text-black hover:bg-jw_red hover:text-white transition-colors"
            >
              All years
            </NuxtLink>
            <NuxtLink
              v-for="year in availableYears"
              :key="year"
              :to="`/blog/years/${year}`"
              class="cursor-pointer rounded-full px-3 py-2 bg-white text-black hover:bg-jw_red hover:text-white transition-colors"
            >
              {{ year }}
            </NuxtLink>
          </div>
        </details>

        <details v-if="availableTags.length" ref="tagsDetails" class="relative bg-jw_blue col-span-2 sm:col-span-1">
          <summary class="flex cursor-pointer select-none list-none items-center justify-between px-3 py-2 font-heading [&::-webkit-details-marker]:hidden">
            Tags
            <svg class="size-5 shrink-0 text-jw_red transition-transform [[open]_&]:rotate-180" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3">
              <path d="M4 12l12 10 12-10"/>
            </svg>
          </summary>
          <div class="flex flex-wrap gap-2.5 border border-t-0 bg-jw_blue p-3 shadow-md sm:absolute sm:left-0 sm:right-0 sm:top-full sm:z-10">
            <NuxtLink
              to="/blog"
              class="cursor-pointer rounded-full px-3 py-2 bg-white text-black hover:bg-jw_red hover:text-white transition-colors"
            >
              All tags
            </NuxtLink>
            <NuxtLink
              v-for="tag in availableTags"
              :key="tag"
              :to="`/blog/tags/${tagSlug(tag)}`"
              class="cursor-pointer rounded-full px-3 py-2 bg-white text-black hover:bg-jw_red hover:text-white transition-colors"
            >
              {{ tag }}
            </NuxtLink>
          </div>
        </details>
      </div>

      <NuxtLink
        v-if="heroPost"
        :to="`/blog/${heroPost.slug}`"
        class="group mt-8 block"
      >
        <div class="relative w-full overflow-hidden lg:flex lg:h-[28rem] lg:justify-start">
          <img
            v-if="featuredImageUrl(heroPost.featuredImage, 1200)"
            :src="featuredImageUrl(heroPost.featuredImage, 1200)!"
            :alt="featuredImageAlt(heroPost.featuredImage, postTitle(heroPost))"
            class="h-auto max-h-[28rem] max-w-full w-auto object-contain lg:h-full transition-transform duration-300 group-hover:-translate-y-4"
          />
          <div class="bg-jw_red lg:absolute lg:bottom-12 lg:left-64 lg:right-3 px-8 py-5 group-hover:bg-jw_blue">
            <h2 class="font-heading text-3xl leading-snug text-jw_blue group-hover:text-jw_red">
              {{ postTitle(heroPost) }}
            </h2>
            <p class="mt-0.5 font-body text-sm uppercase tracking-wide text-white group-hover:text-jw_red">
              {{ formatDate(heroPost.publishedAt) }}
            </p>
            <p v-if="heroExcerpt" class="mt-2 font-body text-white group-hover:text-jw_red">
              {{ heroExcerpt }}
            </p>
          </div>
        </div>
      </NuxtLink>

      <BlogPostGrid :posts="gridPosts" />

      <div
        v-if="totalPages > 1"
        class="mt-10 flex items-center justify-between border-t border-black pt-6"
      >
        <NuxtLink
          v-if="page > 1"
          :to="page === 2 ? '/blog' : `/blog/page/${page - 1}`"
          class="px-2 py-1 font-heading text-lg rounded-2xl hover:bg-jw_red hover:text-jw_blue transition-colors hover:decoration-none hover:underline"
        >
          ← Previous
        </NuxtLink>
        <span v-else class="px-2 py-1 font-heading text-lg rounded-2xl opacity-30">← Previous</span>

        <span class="font-body text-sm text-jw_grey">
          Page {{ page }} of {{ totalPages }}
        </span>

        <NuxtLink
          v-if="page < totalPages"
          :to="`/blog/page/${page + 1}`"
          class="px-3 pt-2 pb-1 font-heading text-lg rounded-full hover:bg-jw_red hover:text-jw_blue transition-colors hover:underline"
        >
          Next →
        </NuxtLink>
        <span v-else class="px-3 pt-2 pb-1 font-heading text-lg rounded-full opacity-30">Next →</span>
      </div>
    </section>
  </div>
</template>
