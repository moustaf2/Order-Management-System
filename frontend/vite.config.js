import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Docker Compose sets BACKEND_URL. Without it, the port comes from backend/.env.
  const backendDir = fileURLToPath(new URL('../backend', import.meta.url));
  const { PORT } = loadEnv(mode, backendDir, 'PORT');
  const backendUrl =
    process.env.BACKEND_URL || `http://127.0.0.1:${PORT || 4000}`;

  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      proxy: { '/api': backendUrl },
    },
  };
});
