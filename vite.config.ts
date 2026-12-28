import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { pictureApi } from './server/pictures';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const publicBaseUrl = env.VITE_S8UL_LIVE_API_URL || 'https://s8ul-website-backend.vercel.app';
  const api = pictureApi(env.MONGODB_URI || '', env.MONGODB_DB || 's8ul_archive', env.ADMIN_PASSWORD || '', {
    baseUrl: env.LIVE_API_BASE_URL || publicBaseUrl,
    publicBaseUrl,
    token: env.LIVE_API_ADMIN_TOKEN || '',
  });
  return {
    plugins: [tailwindcss(), {
      name: 'team-picture-api',
      configureServer(server) { server.middlewares.use(api); },
      configurePreviewServer(server) { server.middlewares.use(api); },
    }],
    server: { port: Number(env.PORT || 8080) },
    preview: {
      port: Number(env.PORT || 8080),
      allowedHosts: ['s8ul-website-new.onrender.com'],
    },
    build: { sourcemap: false },
  };
});
