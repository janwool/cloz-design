import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

const apiTarget = process.env.VITE_API_TARGET || 'http://localhost:5002';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3002,
    host: true,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/uploads': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
});
