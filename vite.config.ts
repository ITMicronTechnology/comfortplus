import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { handle, flush } from './server/api.mjs'

/** Mounts the admin/content API inside the dev & preview servers, so `npm run dev` is all you need. */
function comfortApi(): Plugin {
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    handle(req, res).then((done) => { if (!done) next(); }, next);
  };
  return {
    name: 'comfort-plus-api',
    configureServer(server) {
      server.middlewares.use(middleware);
      server.httpServer?.on('close', flush);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), comfortApi()],
  server: {
    // don't reload the page when the API writes its JSON files
    watch: { ignored: ['**/server/data/**'] },
  },
})
