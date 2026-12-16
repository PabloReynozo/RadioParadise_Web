import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/stream': {
        target: 'http://212.84.160.3:4199',
        changeOrigin: true,
      },
      '/status-json.xsl': {
        target: 'http://212.84.160.3:4199',
        changeOrigin: true,
      },
    },
  },
});
