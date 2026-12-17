import { isGroup } from '../models/group'
import type { Group, GroupInput } from '../models/group'

const apiUrl: string = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// the backend sends errors like { "error": "message" }
function getErrorMessage(body: unknown): string | null {
  if (typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string') {
    return body.error
  }
  return null
}

// sends a request and returns the JSON body (null when there is no body)
export async function request(path: string, method = 'GET', body?: unknown): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(apiUrl + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot connect to the server')
  }

  if (response.status === 204) return null

  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(getErrorMessage(data) ?? 'Request failed (' + response.status + ')')
  }
  return data
}

function readGroup(data: unknown): Group {
  if (!isGroup(data)) throw new Error('The server sent wrong data')
  return data
}

export async function getGroups(): Promise<Group[]> {
  const data = await request('/groups')
  if (!Array.isArray(data) || !data.every(isGroup)) {
    throw new Error('The server sent wrong data')
  }
  return data
}

export async function getGroup(id: number): Promise<Group> {
  return readGroup(await request('/groups/' + id))
}

export async function createGroup(input: GroupInput): Promise<Group> {
  return readGroup(await request('/groups', 'POST', input))
}

export async function updateGroup(id: number, input: GroupInput): Promise<Group> {
  return readGroup(await request('/groups/' + id, 'PUT', input))
}

export async function deleteGroup(id: number): Promise<void> {
  await request('/groups/' + id, 'DELETE')
}

export async function postDraw(id: number): Promise<Group> {
  return readGroup(await request('/groups/' + id + '/draw', 'POST'))
}

// returns the name of the person that this participant has to give a gift to
export async function postResult(id: number, name: string, code: string): Promise<string> {
  const data = await request('/groups/' + id + '/result', 'POST', { name, code })
  if (typeof data !== 'object' || data === null || !('recipient' in data) || typeof data.recipient !== 'string') {
    throw new Error('The server sent wrong data')
  }
  return data.recipient
}

// the server also sends a secret code of the new participant
export async function postParticipant(id: number, name: string): Promise<{ group: Group; code: string }> {
  const data = await request('/groups/' + id + '/participants', 'POST', { name })
  if (typeof data !== 'object' || data === null || !('group' in data) || !('code' in data)) {
    throw new Error('The server sent wrong data')
  }
  if (typeof data.code !== 'string') throw new Error('The server sent wrong data')
  return { group: readGroup(data.group), code: data.code }
}

export async function deleteParticipant(id: number, name: string): Promise<Group> {
  return readGroup(await request('/groups/' + id + '/participants/' + encodeURIComponent(name), 'DELETE'))
}
