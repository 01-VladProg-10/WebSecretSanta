<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import StatusMessage from './StatusMessage.vue'

const props = defineProps<{
  participants: string[]
  locked: boolean
  adding: boolean
  removing: boolean
  error: string
}>()

const emit = defineEmits<{
  add: [name: string]
  remove: [name: string]
}>()

const name = ref('')
const touched = ref(false)

const nameError = computed(() => {
  const text = name.value.trim()
  if (text === '') return 'Name is required'
  if (text.length > 30) return 'Name can have at most 30 characters'
  const exists = props.participants.some((p) => p.toLowerCase() === text.toLowerCase())
  if (exists) return 'This name is already in the group'
  return ''
})

function submit() {
  if (nameError.value) return
  emit('add', name.value.trim())
}

// clear the field after a successful add
watch(
  () => props.adding,
  (now, before) => {
    if (before && !now && props.error === '') {
      name.value = ''
      touched.value = false
    }
  },
)
</script>

<template>
  <div class="card">
    <h2>Participants ({{ participants.length }})</h2>

    <form v-if="!locked" class="add-form" @submit.prevent="submit">
      <div class="add-row">
        <input
          v-model="name"
          type="text"
          placeholder="Participant name"
          aria-label="Participant name"
          @input="touched = true"
        />
        <button type="submit" class="button" :disabled="adding || nameError !== ''">
          {{ adding ? 'Adding...' : 'Add' }}
        </button>
      </div>
      <p v-if="touched && nameError" class="field-error">{{ nameError }}</p>
    </form>
    <p v-else>The draw is done, so participants cannot be changed.</p>

    <p v-if="error" class="field-error">{{ error }}</p>

    <StatusMessage v-if="participants.length === 0" type="empty" text="No participants yet." />

    <ul v-else class="participants">
      <li v-for="participant in participants" :key="participant">
        <span>{{ participant }}</span>
        <button
          v-if="!locked"
          class="button small"
          :disabled="removing"
          :aria-label="'Remove ' + participant"
          @click="emit('remove', participant)"
        >
          Remove
        </button>
      </li>
    </ul>
  </div>
</template>
