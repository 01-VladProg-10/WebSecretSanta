<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { Group } from '../models/group'

defineProps<{
  group: Group
  disabled: boolean
}>()

defineEmits<{
  edit: []
  delete: []
}>()
</script>

<template>
  <div class="card">
    <h2>{{ group.name }}</h2>
    <p v-if="group.description">{{ group.description }}</p>
    <p>📅 {{ group.date }}</p>
    <p>👥 Participants: {{ group.participants.length }}</p>
    <p>
      <span class="badge" :class="{ done: group.drawn }">
        {{ group.drawn ? 'Draw done' : 'Not drawn yet' }}
      </span>
    </p>
    <div class="actions">
      <RouterLink :to="'/groups/' + group.id" class="button secondary">Open</RouterLink>
      <button class="button secondary" :disabled="disabled" @click="$emit('edit')">Edit</button>
      <button class="button" :disabled="disabled" @click="$emit('delete')">Delete</button>
    </div>
  </div>
</template>
