/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'crypto';

const authPassword = process.env.VITE_AUTH_PASSWORD || '';
const passwordHash = authPassword ? createHash('sha256').update(authPassword).digest('hex') : '';

export default defineConfig({
  plugins: [react()],
  define: {
    __AUTH_USERNAME__: JSON.stringify(process.env.VITE_AUTH_USERNAME || 'admin'),
    __AUTH_PASSWORD_HASH__: JSON.stringify(passwordHash),
    __AUTH_ENABLED__: JSON.stringify(process.env.VITE_ENABLE_AUTH === 'true'),
  },
  optimizeDeps: {
    include: ['pdfjs-dist'],
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-antd': ['antd', '@ant-design/icons'],
          'vendor-pdf': ['pdfjs-dist', 'pdf-lib'],
          'vendor-utils': ['jszip', 'file-saver', 'zustand', 'i18next', 'react-i18next'],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'node',
    setupFiles: './src/test/setup.ts',
    exclude: ['node_modules', 'e2e'],
  },
});
