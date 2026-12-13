<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header class="navbar">
    <span class="logo">🎅 Secret Santa</span>
    <nav>
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/groups">Groups</RouterLink>
    </nav>
  </header>

  <main class="container">
    <RouterView />
  </main>
</template>
