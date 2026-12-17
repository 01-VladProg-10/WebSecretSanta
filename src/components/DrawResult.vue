<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

defineProps<{
  checking: boolean
  error: string
  recipient: string
}>()

const emit = defineEmits<{
  check: [name: string, code: string]
}>()

const name = ref('')
const code = ref('')
const touched = reactive({ name: false, code: false })

const nameError = computed(() => (name.value.trim() === '' ? 'Name is required' : ''))
const codeError = computed(() => (code.value.trim() === '' ? 'Secret code is required' : ''))

function submit() {
  if (nameError.value || codeError.value) return
  emit('check', name.value.trim(), code.value.trim())
}
</script>

<template>
  <form class="card" @submit.prevent="submit">
    <h2>Who did I draw?</h2>
    <p>Enter your name and your secret code to see your result. Only you can see it.</p>

    <div class="field">
      <label for="result-name">Your name</label>
      <input id="result-name" v-model="name" type="text" @blur="touched.name = true" />
      <p v-if="touched.name && nameError" class="field-error">{{ nameError }}</p>
    </div>

    <div class="field">
      <label for="result-code">Secret code</label>
      <input id="result-code" v-model="code" type="text" @blur="touched.code = true" />
      <p v-if="touched.code && codeError" class="field-error">{{ codeError }}</p>
    </div>

    <p v-if="error" class="field-error">{{ error }}</p>

    <button type="submit" class="button" :disabled="checking || nameError !== '' || codeError !== ''">
      {{ checking ? 'Checking...' : 'Show my result' }}
    </button>

    <p v-if="recipient" class="result">
      You are the Secret Santa for: <strong>{{ recipient }}</strong> 🎁
    </p>
  </form>
</template>
