import { ref } from 'vue'

// Runs an async action and remembers if it is loading and if it failed.
// T is the type of the result of the action.
export function useAsync<T>() {
  const loading = ref(false)
  const error = ref('')

  // returns the result, or null when the action failed
  async function run(action: () => Promise<T>): Promise<T | null> {
    loading.value = true
    error.value = ''
    try {
      return await action()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Something went wrong'
      return null
    } finally {
      loading.value = false
    }
  }

  return { loading, error, run }
}
