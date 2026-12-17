import { ref } from 'vue'
import { defineStore } from 'pinia'
import {
  createGroup,
  deleteGroup,
  deleteParticipant,
  getGroup,
  getGroups,
  postDraw,
  postParticipant,
  postResult,
  updateGroup,
} from '../services/api'
import type { Group, GroupInput } from '../models/group'

export const useGroupStore = defineStore('groups', () => {
  const groups = ref<Group[]>([])

  // replaces the group in the list (or adds it when it is not there yet)
  function updateInList(group: Group) {
    const index = groups.value.findIndex((g) => g.id === group.id)
    if (index === -1) {
      groups.value.push(group)
    } else {
      groups.value[index] = group
    }
  }

  async function loadGroups() {
    groups.value = await getGroups()
    return groups.value
  }

  async function loadGroup(id: number) {
    const group = await getGroup(id)
    updateInList(group)
    return group
  }

  async function addGroup(input: GroupInput) {
    const group = await createGroup(input)
    groups.value.push(group)
    return group
  }

  async function editGroup(id: number, input: GroupInput) {
    const group = await updateGroup(id, input)
    updateInList(group)
    return group
  }

  async function removeGroup(id: number) {
    await deleteGroup(id)
    groups.value = groups.value.filter((g) => g.id !== id)
    return id
  }

  async function addParticipant(id: number, name: string) {
    const result = await postParticipant(id, name)
    updateInList(result.group)
    return result
  }

  async function removeParticipant(id: number, name: string) {
    const group = await deleteParticipant(id, name)
    updateInList(group)
    return group
  }

  async function drawGroup(id: number) {
    const group = await postDraw(id)
    updateInList(group)
    return group
  }

  // the result is not saved in the store, because it is private
  function getResult(id: number, name: string, code: string) {
    return postResult(id, name, code)
  }

  return {
    groups,
    loadGroups,
    loadGroup,
    addGroup,
    editGroup,
    removeGroup,
    addParticipant,
    removeParticipant,
    drawGroup,
    getResult,
  }
})
