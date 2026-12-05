import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configured with base: './' so all JS, CSS, and asset paths resolve cleanly
// on GitHub Pages subpaths (e.g. https://<username>.github.io/<repo-name>/).
export default defineConfig({
  plugins: [react()],
  base: './',
});
