import { globSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const pages = globSync(['index.html', 'privacidade/index.html', 'catalogo/*/index.html'], { cwd: root });

export default defineConfig({
  plugins: [react()],
  build: { rolldownOptions: { input: pages.map((page) => fileURLToPath(new URL(page, import.meta.url))) } },
});
