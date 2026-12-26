import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Le serveur est appelé sous /api : même origine pour le navigateur, donc cookie et CSRF inchangés
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // React et les icônes à part : ils restent dans le cache du navigateur d'une version à l'autre.
        // Ant Design n'est pas regroupé : chaque écran n'en charge que ce qu'il utilise (connexion : 262 ko gzip
        // au lieu de 451, mesuré le 26/12/2026 avec le cadre chargé après la connexion)
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            { name: 'icones', test: /node_modules[\\/]@ant-design[\\/]icons/ },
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
