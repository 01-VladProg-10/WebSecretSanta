<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import GroupCard from '../components/GroupCard.vue'
import GroupForm from '../components/GroupForm.vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useAsync } from '../composables/useAsync'
import { useGroupStore } from '../stores/groupStore'
import type { Group, GroupInput } from '../models/group'

const store = useGroupStore()

const { loading, error, run: runLoad } = useAsync<Group[]>()
const { loading: saving, error: saveError, run: runSave } = useAsync<Group>()
const { loading: deleting, error: deleteError, run: runDelete } = useAsync<number>()

const showForm = ref(false)
const editing = ref<Group | null>(null)
const search = ref('')
const sortBy = ref<'name' | 'date'>('name')

const visibleGroups = computed(() => {
  const text = search.value.trim().toLowerCase()
  const list = store.groups.filter((g) => g.name.toLowerCase().includes(text))

  if (sortBy.value === 'name') {
    return list.sort((a, b) => a.name.localeCompare(b.name))
  }
  return list.sort((a, b) => a.date.localeCompare(b.date))
})

function load() {
  runLoad(() => store.loadGroups())
}

function openForm(group: Group | null) {
  editing.value = group
  saveError.value = ''
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editing.value = null
}

async function save(input: GroupInput) {
  const group = editing.value
  let result: Group | null
  if (group) {
    result = await runSave(() => store.editGroup(group.id, input))
  } else {
    result = await runSave(() => store.addGroup(input))
  }
  if (result !== null) closeForm()
}

function remove(group: Group) {
  if (!confirm('Delete group "' + group.name + '"?')) return
  runDelete(() => store.removeGroup(group.id))
}

onMounted(load)
</script>

<template>
  <section>
    <div class="page-header">
      <h1>Groups</h1>
      <button class="button" :disabled="showForm" @click="openForm(null)">New group</button>
    </div>

    <GroupForm
      v-if="showForm"
      :key="editing ? editing.id : 'new'"
      :group="editing"
      :saving="saving"
      :error="saveError"
      @save="save"
      @cancel="closeForm"
    />

    <StatusMessage v-if="loading" type="loading" text="Loading groups..." />

    <StatusMessage v-else-if="error" type="error" :text="error">
      <button class="button" @click="load">Try again</button>
    </StatusMessage>

    <template v-else>
      <div class="toolbar">
        <input v-model="search" type="search" placeholder="Search groups by name" aria-label="Search groups" />
        <select v-model="sortBy" aria-label="Sort groups">
          <option value="name">Sort by name</option>
          <option value="date">Sort by date</option>
        </select>
      </div>

      <p v-if="deleteError" class="field-error">{{ deleteError }}</p>

      <StatusMessage v-if="store.groups.length === 0" type="empty" text="There are no groups yet. Create the first one!" />
      <StatusMessage v-else-if="visibleGroups.length === 0" type="empty" text="No groups match your search." />

      <div v-else class="grid">
        <GroupCard
          v-for="group in visibleGroups"
          :key="group.id"
          :group="group"
          :disabled="deleting"
          @edit="openForm(group)"
          @delete="remove(group)"
        />
      </div>
    </template>
  </section>
</template>
