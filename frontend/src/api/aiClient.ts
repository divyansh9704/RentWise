import axios from 'axios'

/**
 * Client for the FastAPI AI service. In development and in the nginx image the
 * AI routes (/ask, /maps, /score, /ai, /reviews) are reverse-proxied, so an empty
 * base URL keeps same-origin requests. Set VITE_AI_SERVICE_URL when the AI service
 * is deployed on a separate host.
 */
const aiClient = axios.create({
  baseURL: import.meta.env.VITE_AI_SERVICE_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
})

export default aiClient
