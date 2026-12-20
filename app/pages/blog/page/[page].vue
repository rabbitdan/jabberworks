<script setup lang="ts">
const param = String(useRoute().params.page)
const page = Number(param)

if (!/^[1-9]\d*$/.test(param) || page < 2) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}
</script>

<template>
  <BlogIndexPage :page="page" />
</template>
