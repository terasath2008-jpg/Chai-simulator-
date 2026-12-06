import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and inlines built assets into dist/index.html
      // so the production build outputs one complete self-contained HTML file.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const htmlPath = path.join(distDir, 'index.html');
          if (fs.existsSync(htmlPath)) {
            let html = fs.readFileSync(htmlPath, 'utf-8');
            html = html.replace(
              /<link\b[^>]*>/g,
              (full) => {
                if (!/rel=["']stylesheet["']/i.test(full)) return full;
                const hrefMatch = full.match(/href=["']([^"']+)["']/i);
                if (!hrefMatch) return full;
                const cssPath = path.join(distDir, hrefMatch[1].replace(/^\//, ''));
                if (!fs.existsSync(cssPath)) return full;
                const css = fs.readFileSync(cssPath, 'utf-8');
                return `<style>${css}</style>`;
              },
            );
            html = html.replace(
              /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
              (full, src: string) => {
                const jsPath = path.join(distDir, src.replace(/^\//, ''));
                if (!fs.existsSync(jsPath)) return full;
                const js = fs.readFileSync(jsPath, 'utf-8');
                return `<script type="module">${js}</script>`;
              },
            );
            fs.writeFileSync(htmlPath, html, 'utf-8');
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
