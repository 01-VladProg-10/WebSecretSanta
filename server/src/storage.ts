import fs from 'node:fs'

export type StoredParticipant = {
  name: string
  code: string
  recipient: string | null
}

export type StoredGroup = {
  id: number
  name: string
  description: string
  date: string
  participants: StoredParticipant[]
  drawn: boolean
}

type Data = {
  nextId: number
  groups: StoredGroup[]
}

const file = new URL('../data.json', import.meta.url)

function load(): Data {
  try {
    const text = fs.readFileSync(file, 'utf-8')
    return JSON.parse(text)
  } catch {
    return { nextId: 1, groups: [] }
  }
}

export const data: Data = load()

export function save() {
  fs.writeFileSync(file, JSON.stringify(data, null, 2))
}
