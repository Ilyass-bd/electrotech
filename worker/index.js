// Serves the site (dist/) and one small API for the advice chat.
import { adviceApi } from './advice-api.js'

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname === '/api/advice') return adviceApi(request, env)
    return Response.json({ error: 'not_found' }, { status: 404 })
  },
}
