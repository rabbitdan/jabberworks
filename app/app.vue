<template>
  <div class="site-shell">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:underline"
    >Skip to main content</a>
    <NuxtRouteAnnouncer />
    <TheHeader />
    <main id="main-content" tabindex="-1" class="site-main">
      <NuxtPage />
    </main>
    <TheFooter />
  </div>
</template>

<style scoped>
.site-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.site-main {
  flex: 1;
}
</style>
