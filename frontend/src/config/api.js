export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? 'http://localhost:8080' : '')
).replace(/\/+$/, '')

export const DEMO_MODE =
  import.meta.env.PROD &&
  !import.meta.env.VITE_API_BASE_URL