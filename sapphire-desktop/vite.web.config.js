// Web build of the same UI, served by Laravel at https://<api-domain>/app/
// Output goes straight into the Laravel project: ../sapphire-api/public/app
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/app/',
  build: {
    outDir: '../sapphire-api/public/app',
    emptyOutDir: true,
    target: 'es2021',
  },
});
