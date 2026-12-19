import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync, mkdirSync } from 'node:fs';

export default defineConfig({
  base: './',
  plugins: [react(), {
    name: 'copy-lesson-assets',
    closeBundle() {
      mkdirSync('dist/website', { recursive: true });
      cpSync('website/assets', 'dist/website/assets', { recursive: true });
    },
  }],
});
