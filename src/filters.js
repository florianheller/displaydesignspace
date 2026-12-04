// Utility used as a template filter (Vue 2's global filters were removed in Vue 3).
// Import it into a component and expose it as a method to use it in templates:
//   import { capitalize } from './filters'
//   ...
//   methods: { capitalize }
export function capitalize(value) {
  if (!value) return ''
  value = value.toString()
  return value.charAt(0).toUpperCase() + value.slice(1)
}
