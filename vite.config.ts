import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** Runs api/mika.ts inside `npm run dev`, so Mika's AI works locally without Vercel. Keys stay on the server side. */
const localApi = (mode: string): Plugin => ({
  name: 'local-api', apply: 'serve',
  configureServer(server) {
    const env = loadEnv(mode, server.config.root, '')
    for (const k of ['GROQ_API_KEY', 'MIKA_MODEL']) if (env[k]) process.env[k] = env[k]
    server.middlewares.use('/api/mika', async (req, res) => {
      try {
        const api = await server.ssrLoadModule('/api/mika.ts')
        const chunks: Buffer[] = []
        for await (const c of req) chunks.push(c as Buffer)
        const headers = new Headers()
        for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string' && !k.startsWith(':')) headers.set(k, v)
        const post = req.method === 'POST'
        const out: Response = post ? await api.POST(new Request('http://localhost/api/mika', { method: 'POST', headers, body: Buffer.concat(chunks) })) : api.GET()
        res.statusCode = out.status
        out.headers.forEach((v, k) => res.setHeader(k, v))
        res.end(await out.text())
      } catch (e) { console.error('local api', e instanceof Error ? e.message : 'error'); res.statusCode = 500; res.end() }
    })
  },
})

// `npm run build:single` packs the whole site into one HTML file for offline viewing.
export default defineConfig(({ mode }) => ({
  plugins: [react(), localApi(mode), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', chunkSizeWarningLimit: 900 },
}))
