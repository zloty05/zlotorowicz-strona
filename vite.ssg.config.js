import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Osobna konfiguracja dla builda SSR używanego przez prerender.
// vite.config.js zostaje nietknięty, więc `npm run dev` działa dokładnie jak dotąd.
//
// `entryFileNames` przypina nazwę pliku wyjściowego, żeby scripts/prerender.mjs nie
// musiał szukać pliku z hashem.
export default defineConfig({
  plugins: [react()],
  build: {
    ssr: 'src/entry-ssg.jsx',
    outDir: 'dist-ssg',
    emptyOutDir: true,
    rollupOptions: {
      output: { format: 'es', entryFileNames: 'entry-ssg.js' },
    },
  },
})
