export type Group = {
  id: number
  name: string
  description: string
  date: string
  participants: string[]
  drawn: boolean
}

// data sent when creating or editing a group
export type GroupInput = {
  name: string
  description: string
  date: string
}

// checks if the data from the server really looks like a group
export function isGroup(value: unknown): value is Group {
  if (typeof value !== 'object' || value === null) return false
  const g = value as Record<string, unknown>

  return (
    typeof g.id === 'number' &&
    typeof g.name === 'string' &&
    typeof g.description === 'string' &&
    typeof g.date === 'string' &&
    Array.isArray(g.participants) &&
    g.participants.every((p) => typeof p === 'string') &&
    typeof g.drawn === 'boolean'
  )
}
