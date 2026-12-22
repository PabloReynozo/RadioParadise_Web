import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/stream': {
        target: 'https://audio.bitsur.cl:8186',
        changeOrigin: true,
      },
      '/radio-metadata': {
        target: 'https://audio.bitsur.cl:8186',
        changeOrigin: true,
        rewrite: () => '/statistics?json=1',
      },
    },
  },
});
