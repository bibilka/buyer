import { ref, shallowRef, watch } from 'vue'
import { getOrder } from '../api/orders'

export function useOrder(number, scenario) {
  const order = shallowRef(null)
  const isLoading = ref(true)
  const error = ref('')
  const retryKey = ref(0)

  watch([scenario, retryKey], async ([state], previous, onCleanup) => {
    const controller = new AbortController()
    let active = true
    let timedOut = false
    const timeout = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, 10000)

    onCleanup(() => {
      active = false
      clearTimeout(timeout)
      controller.abort()
    })

    isLoading.value = true
    error.value = ''

    try {
      const snapshot = await getOrder(number, state, controller.signal)
      if (active) order.value = snapshot
    } catch (requestError) {
      if (!active) return
      error.value = timedOut ? 'Сервер не ответил вовремя. Повторите попытку.' : requestError.message
    } finally {
      clearTimeout(timeout)
      if (active) isLoading.value = false
    }
  }, { immediate: true, flush: 'sync' })

  function reload() {
    retryKey.value += 1
  }

  return { order, isLoading, error, reload }
}
