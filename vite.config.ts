import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies root assets/images (and src/assets if present) into dist/ so both
      // direct GitHub Pages root hosting and Vite dist/ builds resolve ./assets/images/... identically.
      {
        name: 'copy-static-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          const rootAssets = path.resolve(__dirname, 'assets/images');
          if (fs.existsSync(rootAssets)) {
            fs.cpSync(rootAssets, path.resolve(distDir, 'assets/images'), {
              recursive: true,
              force: true,
            });
          }
          const srcAssets = path.resolve(__dirname, 'src/assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, path.resolve(distDir, 'src/assets'), {
              recursive: true,
              force: true,
            });
          }
          for (const file of ['CNAME', '.nojekyll']) {
            const srcFile = path.resolve(__dirname, file);
            if (fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, path.resolve(distDir, file));
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
