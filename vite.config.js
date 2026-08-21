import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { 'react-hot-toast': path.resolve(__dirname, 'src/lib/hotToastShim.jsx') },
  },
  server: {
    proxy: {
      '/api': {
        target: globalThis.process?.env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8001',
        changeOrigin: true,
      },
    },
  },
});

