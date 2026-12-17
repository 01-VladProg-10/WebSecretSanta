import { ref } from 'vue'
import { defineStore } from 'pinia'
import { createGroup, deleteGroup, getGroups, updateGroup } from '../services/api'
import type { Group, GroupInput } from '../models/group'

export const useGroupStore = defineStore('groups', () => {
  const groups = ref<Group[]>([])

  async function loadGroups() {
    groups.value = await getGroups()
    return groups.value
  }

  async function addGroup(input: GroupInput) {
    const group = await createGroup(input)
    groups.value.push(group)
    return group
  }

  async function editGroup(id: number, input: GroupInput) {
    const group = await updateGroup(id, input)
    const index = groups.value.findIndex((g) => g.id === id)
    if (index !== -1) groups.value[index] = group
    return group
  }

  async function removeGroup(id: number) {
    await deleteGroup(id)
    groups.value = groups.value.filter((g) => g.id !== id)
    return id
  }

  return { groups, loadGroups, addGroup, editGroup, removeGroup }
})
