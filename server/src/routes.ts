import { Router } from 'express'
import { data, save } from './storage'
import type { StoredGroup } from './storage'

const router = Router()

// the public version of a group: no codes and no draw results
function toPublic(group: StoredGroup) {
  return {
    id: group.id,
    name: group.name,
    description: group.description,
    date: group.date,
    participants: group.participants.map((p) => p.name),
    drawn: group.drawn,
  }
}

function findGroup(id: string) {
  return data.groups.find((g) => g.id === Number(id))
}

function readText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

// returns an error message or null
function checkGroup(name: string, description: string, date: string): string | null {
  if (name === '') return 'Name is required'
  if (name.length > 50) return 'Name can have at most 50 characters'
  if (description.length > 200) return 'Description can have at most 200 characters'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date))) {
    return 'Date must look like 2026-12-24'
  }
  return null
}

function makeCode(): string {
  return Math.random().toString(36).slice(2, 8)
}

router.get('/', (req, res) => {
  res.json(data.groups.map(toPublic))
})

router.get('/:id', (req, res) => {
  const group = findGroup(req.params.id)
  if (!group) return res.status(404).json({ error: 'Group not found' })
  res.json(toPublic(group))
})

router.post('/', (req, res) => {
  const body = (req.body ?? {}) as { name?: unknown; description?: unknown; date?: unknown }
  const name = readText(body.name)
  const description = readText(body.description)
  const date = readText(body.date)

  const error = checkGroup(name, description, date)
  if (error) return res.status(400).json({ error })

  const group: StoredGroup = {
    id: data.nextId,
    name,
    description,
    date,
    participants: [],
    drawn: false,
  }
  data.nextId++
  data.groups.push(group)
  save()
  res.status(201).json(toPublic(group))
})

router.put('/:id', (req, res) => {
  const group = findGroup(req.params.id)
  if (!group) return res.status(404).json({ error: 'Group not found' })

  const body = (req.body ?? {}) as { name?: unknown; description?: unknown; date?: unknown }
  const name = readText(body.name)
  const description = readText(body.description)
  const date = readText(body.date)

  const error = checkGroup(name, description, date)
  if (error) return res.status(400).json({ error })

  group.name = name
  group.description = description
  group.date = date
  save()
  res.json(toPublic(group))
})

router.delete('/:id', (req, res) => {
  const group = findGroup(req.params.id)
  if (!group) return res.status(404).json({ error: 'Group not found' })

  data.groups = data.groups.filter((g) => g.id !== group.id)
  save()
  res.status(204).end()
})

// the code is returned only once, here. The participant needs it to see the draw result.
router.post('/:id/participants', (req, res) => {
  const group = findGroup(req.params.id)
  if (!group) return res.status(404).json({ error: 'Group not found' })
  if (group.drawn) return res.status(409).json({ error: 'The draw has already happened' })

  const body = (req.body ?? {}) as { name?: unknown }
  const name = readText(body.name)
  if (name === '') return res.status(400).json({ error: 'Name is required' })
  if (name.length > 30) return res.status(400).json({ error: 'Name can have at most 30 characters' })

  const exists = group.participants.some((p) => p.name.toLowerCase() === name.toLowerCase())
  if (exists) return res.status(409).json({ error: 'This name is already in the group' })

  const code = makeCode()
  group.participants.push({ name, code, recipient: null })
  save()
  res.status(201).json({ group: toPublic(group), code })
})

router.delete('/:id/participants/:name', (req, res) => {
  const group = findGroup(req.params.id)
  if (!group) return res.status(404).json({ error: 'Group not found' })
  if (group.drawn) return res.status(409).json({ error: 'The draw has already happened' })

  const name = req.params.name
  const exists = group.participants.some((p) => p.name === name)
  if (!exists) return res.status(404).json({ error: 'Participant not found' })

  group.participants = group.participants.filter((p) => p.name !== name)
  save()
  res.json(toPublic(group))
})

export default router
