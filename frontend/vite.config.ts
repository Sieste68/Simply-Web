import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Le serveur est appelé sous /api : même origine pour le navigateur, donc cookie et CSRF inchangés
export default defineConfig({
  plugins: [react()],
  build: {
    // Ant Design seul dépasse 1 Mo : le seuil d'alerte par défaut (500 ko) ne dit plus rien d'utile
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      output: {
        // Bibliothèques à part : elles restent dans le cache du navigateur d'une version à l'autre
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            { name: 'icones', test: /node_modules[\\/]@ant-design[\\/]icons/ },
            { name: 'antd', test: /node_modules[\\/]/ },
          ],
        },
      },
    },
  },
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
