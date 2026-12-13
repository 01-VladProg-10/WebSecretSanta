<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="card">
    <h1>Page not found</h1>
    <p>This page does not exist.</p>
    <RouterLink to="/" class="button">Back to home</RouterLink>
  </section>
</template>
