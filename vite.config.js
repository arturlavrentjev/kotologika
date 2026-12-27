
import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const projectRoot = dirname(fileURLToPath(import.meta.url));
const partialsRoot = resolve(projectRoot, 'src/partials');

const htmlInputs = {
  index: resolve(projectRoot, 'index.html'),
  solutions: resolve(projectRoot, 'solutions.html'),
  solution: resolve(projectRoot, 'solution.html'),
  error404: resolve(projectRoot, '404.html')
};

const includePattern = /<!--\s*@include\s+([a-zA-Z0-9_./-]+\.html)\s*-->/g;

function htmlPartials() {
  return {
    name: 'html-partials',

    transformIndexHtml: {
      order: 'pre',

      async handler(html) {
        const includes = [...html.matchAll(includePattern)];

        const partials = await Promise.all(
          includes.map(async ([, partial]) => {
            const path = resolve(partialsRoot, partial);

            if (!path.startsWith(`${partialsRoot}${sep}`)) {
              throw new Error(
                `HTML partial is outside the partials directory: ${partial}`
              );
            }

            return readFile(path, 'utf8');
          })
        );

        let index = 0;

        return html.replace(
          includePattern,
          () => partials[index++]
        );
      }
    }
  };
}

function getAssetFolder(assetInfo) {
  const ext = extname(assetInfo.name || '').toLowerCase();

  // Стили
  if (ext === '.css') {
    return 'css';
  }

  // JavaScript
  if (ext === '.js' || ext === '.mjs') {
    return 'js';
  }

  // Изображения
  if ([
    '.png',
    '.jpg',
    '.jpeg',
    '.webp',
    '.gif',
    '.svg',
    '.avif',
    '.ico'
  ].includes(ext)) {
    return 'images';
  }

  // Шрифты
  if ([
    '.woff',
    '.woff2',
    '.ttf',
    '.otf',
    '.eot'
  ].includes(ext)) {
    return 'fonts';
  }

  // Остальные ресурсы
  return 'other';
}

export default defineConfig({
  base: './',

  appType: 'mpa',

  plugins: [
    htmlPartials()
  ],

  build: {
    outDir: 'production/dist',

    emptyOutDir: true,

    assetsDir: 'assets',

    rollupOptions: {
      input: htmlInputs,

      output: {
        // Основные JS-файлы
        entryFileNames: 'assets/js/[name]-[hash].js',

        // Дополнительные JS-модули
        chunkFileNames: 'assets/js/[name]-[hash].js',

        // CSS, изображения, шрифты
        assetFileNames: (assetInfo) => {
          const folder = getAssetFolder(assetInfo);

          return `assets/${folder}/[name]-[hash][extname]`;
        }
      }
    }
  }
});
