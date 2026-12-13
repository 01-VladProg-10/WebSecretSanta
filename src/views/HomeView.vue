<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="card">
    <h1>Welcome to Secret Santa</h1>
    <p>Organize a Christmas gift exchange with your friends, family or coworkers.</p>
    <RouterLink to="/groups" class="button">Go to groups</RouterLink>
  </section>
</template>
