import { defineConfig, type Plugin, type Connect } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

const apiTarget = process.env.VITE_API_TARGET || 'http://localhost:5002';

// Map URL paths to their corresponding HTML entry files for dev/preview server.
// Keep the most specific rules first so nested MPA pages win over section roots.
const mpaRoutes: Array<{ pattern: RegExp; entry: string }> = [
  { pattern: /^\/blog\/how-to-use-clo3d-for-beginners\/?$/, entry: '/blog/how-to-use-clo3d-for-beginners/index.html' },
  { pattern: /^\/blog\/how-to-open-zprj-files\/?$/, entry: '/blog/how-to-open-zprj-files/index.html' },
  { pattern: /^\/blog\/clo3d-vs-zbrush-for-fashion-design\/?$/, entry: '/blog/clo3d-vs-zbrush-for-fashion-design/index.html' },
  { pattern: /^\/resources\/clo3d-templates\/t-shirts\/?$/, entry: '/resources/clo3d-templates/t-shirts/index.html' },
  { pattern: /^\/resources\/clo3d-templates\/jackets\/?$/, entry: '/resources/clo3d-templates/jackets/index.html' },
  { pattern: /^\/resources\/clo3d-templates\/hoodies\/?$/, entry: '/resources/clo3d-templates/hoodies/index.html' },
  { pattern: /^\/resources\/clo3d-templates\/?$/, entry: '/resources/clo3d-templates/index.html' },
  { pattern: /^\/resource-detail\/[^/]+\/?$/, entry: '/resource-detail/index.html' },
  { pattern: /^\/resources\/zprj-downloads\/?$/, entry: '/resources/zprj-downloads/index.html' },
  { pattern: /^\/resources\/3d-garment-patterns\/?$/, entry: '/resources/3d-garment-patterns/index.html' },
  { pattern: /^\/mockups(?:\/[^/]+)?\/?$/, entry: '/mockups/index.html' },
  { pattern: /^\/editor(?:\/[^/]+)?\/?$/, entry: '/editor/index.html' },
  { pattern: /^\/share(?:\/[^/]+)?\/?$/, entry: '/share/index.html' },
  { pattern: /^\/auth\/?$/, entry: '/auth/index.html' },
  { pattern: /^\/blog\/?$/, entry: '/blog/index.html' },
  { pattern: /^\/dashboard\/?$/, entry: '/dashboard/index.html' },
  { pattern: /^\/fashion-models\/?$/, entry: '/fashion-models/index.html' },
  { pattern: /^\/pricing\/?$/, entry: '/pricing/index.html' },
  { pattern: /^\/renders\/?$/, entry: '/renders/index.html' },
  { pattern: /^\/resources\/?$/, entry: '/resources/index.html' },
  { pattern: /^\/settings\/?$/, entry: '/settings/index.html' },
  { pattern: /^\/t-shirt-mockup\/?$/, entry: '/t-shirt-mockup/index.html' },
  { pattern: /^\/try-on\/?$/, entry: '/try-on/index.html' }
];

function mpaRouteMiddleware(req: Connect.IncomingMessage, _res: Connect.ServerResponse, next: Connect.NextFunction) {
  const url = req.url || '/';
  const pathname = url.split('?')[0];
  const route = mpaRoutes.find(({ pattern }) => pattern.test(pathname));
  if (route) {
    req.url = route.entry + url.slice(pathname.length);
  }
  next();
}

function mpaDevPlugin(): Plugin {
  return {
    name: 'mpa-dev-routes',
    configureServer(server) {
      server.middlewares.use(mpaRouteMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(mpaRouteMiddleware);
    }
  };
}

export default defineConfig({
  plugins: [mpaDevPlugin(), vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@components': resolve(__dirname, 'src/components'),
      '@views': resolve(__dirname, 'src/views'),
      '@stores': resolve(__dirname, 'src/stores'),
      '@utils': resolve(__dirname, 'src/utils'),
      '@types': resolve(__dirname, 'src/types'),
      '@assets': resolve(__dirname, 'src/assets')
    }
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true
      },
      '/uploads': {
        target: apiTarget,
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      input: {
        landing: resolve(__dirname, 'index.html'),
        auth: resolve(__dirname, 'auth/index.html'),
        'blog-clo3d-vs-zbrush': resolve(__dirname, 'blog/clo3d-vs-zbrush-for-fashion-design/index.html'),
        'blog-zprj-files': resolve(__dirname, 'blog/how-to-open-zprj-files/index.html'),
        'blog-clo3d-beginners': resolve(__dirname, 'blog/how-to-use-clo3d-for-beginners/index.html'),
        blog: resolve(__dirname, 'blog/index.html'),
        dashboard: resolve(__dirname, 'dashboard/index.html'),
        editor: resolve(__dirname, 'editor/index.html'),
        'fashion-models': resolve(__dirname, 'fashion-models/index.html'),
        mockups: resolve(__dirname, 'mockups/index.html'),
        pricing: resolve(__dirname, 'pricing/index.html'),
        'resource-detail': resolve(__dirname, 'resource-detail/index.html'),
        renders: resolve(__dirname, 'renders/index.html'),
        'resources-3d-garment-patterns': resolve(__dirname, 'resources/3d-garment-patterns/index.html'),
        'resources-clo3d-templates-hoodies': resolve(__dirname, 'resources/clo3d-templates/hoodies/index.html'),
        'resources-clo3d-templates': resolve(__dirname, 'resources/clo3d-templates/index.html'),
        'resources-clo3d-templates-jackets': resolve(__dirname, 'resources/clo3d-templates/jackets/index.html'),
        'resources-clo3d-templates-t-shirts': resolve(__dirname, 'resources/clo3d-templates/t-shirts/index.html'),
        resources: resolve(__dirname, 'resources/index.html'),
        'resources-zprj-downloads': resolve(__dirname, 'resources/zprj-downloads/index.html'),
        settings: resolve(__dirname, 'settings/index.html'),
        share: resolve(__dirname, 'share/index.html'),
        't-shirt-mockup': resolve(__dirname, 't-shirt-mockup/index.html'),
        'try-on': resolve(__dirname, 'try-on/index.html')
      }
    }
  }
})
