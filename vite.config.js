import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    modulePreload: {
      resolveDependencies(_filename, deps) {
        return deps.filter((dep) => !dep.includes('three-vendor'));
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');

          // Keep Vite/Rollup runtime helpers out of the async 3D chunk.
          // If the preload helper lands in three-vendor, the entry must
          // statically import that entire chunk on every page load.
          if (
            normalized.includes('preload-helper') ||
            normalized.includes('commonjsHelpers')
          ) {
            return 'react-vendor';
          }

          if (!normalized.includes('/node_modules/')) return;

          const inPackage = (pkg) =>
            normalized.includes(`/node_modules/${pkg}/`) ||
            normalized.endsWith(`/node_modules/${pkg}`);

          // React DOM client entry (`react-dom/client`) must stay with React.
          // The previous package-name list left that module unassigned, so Rollup
          // placed createRoot and the Vite preload helper inside three-vendor.
          if (
            inPackage('react') ||
            inPackage('react-dom') ||
            inPackage('scheduler') ||
            inPackage('react-router') ||
            inPackage('react-router-dom') ||
            inPackage('@remix-run/router')
          ) {
            return 'react-vendor';
          }

          if (
            inPackage('three') ||
            inPackage('three-stdlib') ||
            normalized.includes('/node_modules/@react-three/')
          ) {
            return 'three-vendor';
          }

          if (
            inPackage('framer-motion') ||
            inPackage('aos') ||
            inPackage('motion-dom') ||
            inPackage('motion-utils')
          ) {
            return 'animation-vendor';
          }
        },
      },
    },
    chunkSizeWarningLimit: 1000,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
})
