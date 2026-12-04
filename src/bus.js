// Simple event bus that replaces the $root.$on/$emit event bus,
// which Vue 3 removed from components.
// Usage:
//   import { bus } from './bus'
//   const off = bus.on('name', handler)   - subscribe, returns an unsubscribe fn
//   bus.emit('name', payload)             - notify all subscribers
const listeners = {}

export const bus = {
  on(event, handler) {
    if (!listeners[event]) listeners[event] = []
    listeners[event].push(handler)
    return () => {
      const i = listeners[event].indexOf(handler)
      if (i > -1) listeners[event].splice(i, 1)
    }
  },
  emit(event, payload) {
    if (!listeners[event]) return
    // Copy so handlers can unsubscribe during emission
    for (const handler of [...listeners[event]]) {
      handler(payload)
    }
  },
}
