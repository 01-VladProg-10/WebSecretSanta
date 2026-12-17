<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import DrawResult from '../components/DrawResult.vue'
import ParticipantList from '../components/ParticipantList.vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useAsync } from '../composables/useAsync'
import { useGroupStore } from '../stores/groupStore'
import type { Group } from '../models/group'

type Code = { name: string; code: string }

const route = useRoute()
const store = useGroupStore()
const id = Number(route.params.id)

const { loading, error, run: runLoad } = useAsync<Group>()
const { loading: adding, error: addError, run: runAdd } = useAsync<Code>()
const { loading: removing, error: removeError, run: runRemove } = useAsync<Group>()

const { loading: drawing, error: drawError, run: runDraw } = useAsync<Group>()
const { loading: checking, error: resultError, run: runResult } = useAsync<string>()

// secret codes of participants added in this session
const codes = ref<Code[]>([])
const recipient = ref('')

const group = computed(() => store.groups.find((g) => g.id === id))

function load() {
  runLoad(() => store.loadGroup(id))
}

async function add(name: string) {
  removeError.value = ''
  const result = await runAdd(async () => {
    const response = await store.addParticipant(id, name)
    return { name, code: response.code }
  })
  if (result !== null) codes.value.push(result)
}

function remove(name: string) {
  addError.value = ''
  runRemove(() => store.removeParticipant(id, name))
}

function draw() {
  if (!confirm('After the draw nobody can be added or removed. Draw now?')) return
  runDraw(() => store.drawGroup(id))
}

async function checkResult(name: string, code: string) {
  recipient.value = ''
  const result = await runResult(() => store.getResult(id, name, code))
  if (result !== null) recipient.value = result
}

onMounted(load)
</script>

<template>
  <section>
    <RouterLink to="/groups">← Back to groups</RouterLink>

    <StatusMessage v-if="loading" type="loading" text="Loading group..." />

    <StatusMessage v-else-if="error" type="error" :text="error">
      <button class="button" @click="load">Try again</button>
    </StatusMessage>

    <template v-else-if="group">
      <div class="card">
        <h1>{{ group.name }}</h1>
        <p v-if="group.description">{{ group.description }}</p>
        <p>📅 {{ group.date }}</p>
        <span class="badge" :class="{ done: group.drawn }">
          {{ group.drawn ? 'Draw done' : 'Not drawn yet' }}
        </span>
      </div>

      <div v-if="codes.length > 0" class="card">
        <h2>Secret codes</h2>
        <p>Give each code to the right person. It is shown only until you leave this page.</p>
        <ul>
          <li v-for="item in codes" :key="item.name">
            <strong>{{ item.name }}</strong>: {{ item.code }}
          </li>
        </ul>
      </div>

      <ParticipantList
        :participants="group.participants"
        :locked="group.drawn"
        :adding="adding"
        :removing="removing"
        :error="addError || removeError"
        @add="add"
        @remove="remove"
      />

      <div v-if="!group.drawn" class="card">
        <h2>Draw</h2>
        <p v-if="group.participants.length < 2">Add at least 2 participants to start the draw.</p>
        <p v-if="drawError" class="field-error">{{ drawError }}</p>
        <button class="button" :disabled="drawing || group.participants.length < 2" @click="draw">
          {{ drawing ? 'Drawing...' : 'Draw names' }}
        </button>
      </div>

      <DrawResult v-else :checking="checking" :error="resultError" :recipient="recipient" @check="checkResult" />
    </template>
  </section>
</template>
