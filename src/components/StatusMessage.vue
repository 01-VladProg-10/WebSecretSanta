<script setup lang="ts">
defineProps<{
  type: 'loading' | 'error' | 'empty'
  text: string
}>()
</script>

<template>
  <div class="status" :class="type">
    <p>{{ text }}</p>
    <slot />
  </div>
</template>
