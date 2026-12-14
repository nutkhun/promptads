import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile } from 'node:fs/promises'
import { Readable } from 'node:stream'
import worker from './api/worker.mjs'

// Run the same API locally as in the Worker. Only bundled presets can be sent as references.
function api(server) {
  const env = {
    ...process.env,
    ASSETS: {
      async fetch(request) {
        const { pathname } = new URL(request.url)
        if (!/^\/images\/\w+\.webp$/.test(pathname)) return new Response(null, { status: 404 })
        const bytes = await readFile(new URL('./public' + pathname, import.meta.url))
        return new Response(bytes, { headers: { 'Content-Type': 'image/webp' } })
      },
    },
  }
  server.middlewares.use(async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next()
    try {
      const proto =
        req.headers['x-forwarded-proto'] === 'https' || req.headers.host.endsWith('.chatgpt.site')
          ? 'https'
          : 'http'
      const request = new Request(new URL(req.url, proto + '://' + req.headers.host), {
        method: req.method,
        headers: req.headers,
        ...(req.method === 'POST' ? { body: Readable.toWeb(req), duplex: 'half' } : {}),
      })
      const response = await worker.fetch(request, env)
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'Request failed. Check your brief and connection.' }))
    }
  })
}
export default defineConfig({
  server: { allowedHosts: ['.chatgpt.site'] },
  plugins: [react(), { name: 'local-api', configureServer: api, configurePreviewServer: api }],
})
