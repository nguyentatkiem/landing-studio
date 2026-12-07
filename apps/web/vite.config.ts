import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            return 'vendor';
          }
          if (id.includes('templateDataPart1')) return 'templates-part1';
          if (id.includes('templateDataPart2')) return 'templates-part2';
          if (id.includes('templateDataPart3')) return 'templates-part3';
          if (id.includes('templateDataPart4')) return 'templates-part4';
          if (id.includes('templateDataPart5')) return 'templates-part5';
          if (id.includes('packages/exporter')) return 'pkg-exporter';
        },
      },
    },
  },
});
