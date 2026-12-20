import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Le serveur est appelé sous /api : même origine pour le navigateur, donc cookie et CSRF inchangés
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: process.env.SERVEUR_API ?? 'http://localhost:3000',
        rewrite: (chemin) => chemin.replace(/^\/api/, ''),
      },
    },
  },
});
