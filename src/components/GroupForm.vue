<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { vFocus } from '../directives/focus'
import type { Group, GroupInput } from '../models/group'

const props = defineProps<{
  group: Group | null
  saving: boolean
  error: string
}>()

const emit = defineEmits<{
  save: [input: GroupInput]
  cancel: []
}>()

const name = ref(props.group?.name ?? '')
const description = ref(props.group?.description ?? '')
const date = ref(props.group?.date ?? '')

// errors are shown only after the user leaves a field
const touched = reactive({ name: false, description: false, date: false })

const nameError = computed(() => {
  const text = name.value.trim()
  if (text === '') return 'Name is required'
  if (text.length > 50) return 'Name can have at most 50 characters'
  return ''
})

const descriptionError = computed(() => {
  if (description.value.trim().length > 200) return 'Description can have at most 200 characters'
  return ''
})

const dateError = computed(() => (date.value === '' ? 'Date is required' : ''))

const hasErrors = computed(() => nameError.value !== '' || descriptionError.value !== '' || dateError.value !== '')

function submit() {
  if (hasErrors.value) return
  emit('save', {
    name: name.value.trim(),
    description: description.value.trim(),
    date: date.value,
  })
}
</script>

<template>
  <form class="card" @submit.prevent="submit">
    <h2>{{ group ? 'Edit group' : 'New group' }}</h2>

    <div class="field">
      <label for="group-name">Name</label>
      <input id="group-name" v-model="name" v-focus type="text" @blur="touched.name = true" />
      <p v-if="touched.name && nameError" class="field-error">{{ nameError }}</p>
    </div>

    <div class="field">
      <label for="group-description">Description</label>
      <textarea id="group-description" v-model="description" rows="3" @blur="touched.description = true"></textarea>
      <p v-if="touched.description && descriptionError" class="field-error">{{ descriptionError }}</p>
    </div>

    <div class="field">
      <label for="group-date">Date of the exchange</label>
      <input id="group-date" v-model="date" type="date" @blur="touched.date = true" />
      <p v-if="touched.date && dateError" class="field-error">{{ dateError }}</p>
    </div>

    <p v-if="error" class="field-error">{{ error }}</p>

    <div class="actions">
      <button type="submit" class="button" :disabled="saving || hasErrors">
        {{ saving ? 'Saving...' : 'Save' }}
      </button>
      <button type="button" class="button secondary" :disabled="saving" @click="emit('cancel')">Cancel</button>
    </div>
  </form>
</template>
