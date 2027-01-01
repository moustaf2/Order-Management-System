import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Read the backend port from backend/.env, so it is set in one place only.
  const backendDir = fileURLToPath(new URL('../backend', import.meta.url));
  const { PORT } = loadEnv(mode, backendDir, 'PORT');

  return {
    plugins: [react()],
    server: {
      port: 5174,
      strictPort: true,
      proxy: { '/api': `http://127.0.0.1:${PORT || 4000}` },
    },
  };
});
