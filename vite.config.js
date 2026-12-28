
import { readFile } from 'node:fs/promises';
import {
  basename,
  dirname,
  extname,
  resolve,
  sep
} from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import webp from './vite-plugin-webp.js';

const projectRoot = dirname(fileURLToPath(import.meta.url));
const partialsRoot = resolve(projectRoot, 'src/partials');

// Домен сайта
const SITE_URL = 'https://kotologika.ru';

// Папка ресурсов
const ASSET_PREFIX = 'assets/kotologika/assets/';
const ASSET_URL = `${SITE_URL}/${ASSET_PREFIX}`;

// HTML-страницы
const htmlInputs = {
  index: resolve(projectRoot, 'index.html'),
  solutions: resolve(projectRoot, 'solutions.html'),
  solution: resolve(projectRoot, 'solution.html'),
  error404: resolve(projectRoot, '404.html')
};

const includePattern = /<!--\s*@include\s+([a-zA-Z0-9_./-]+\.html)\s*-->/g;

// =====================================================
// Нормализация имени файла
// =====================================================

function formatAssetName(name) {
  return name
    .replace(/%20/gi, '-')
    .replace(/_/g, '-')
    .replace(/\s+/g, '-')
    .toLowerCase();
}

// =====================================================
// HTML partials
// =====================================================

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

// =====================================================
// Определение папки ресурса
// =====================================================

function getAssetFolder(assetInfo) {
  const ext = extname(assetInfo.name || '').toLowerCase();

  if (ext === '.css') return 'css';

  if (ext === '.js' || ext === '.mjs') {
    return 'js';
  }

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

  if ([
    '.woff',
    '.woff2',
    '.ttf',
    '.otf',
    '.eot'
  ].includes(ext)) {
    return 'fonts';
  }

  return 'other';
}

// =====================================================
// Генерация имени ресурса
// =====================================================

function assetFileName(assetInfo) {
  const originalName = assetInfo.name || 'asset';
  const ext = extname(originalName).toLowerCase();
  const name = basename(originalName, ext);

  const folder = getAssetFolder(assetInfo);

  return `${ASSET_PREFIX}${folder}/${formatAssetName(name)}${ext}`;
}

// =====================================================
// Обработка путей
// =====================================================

function modxPaths(enabled) {
  return {
    name: 'modx-paths',
    apply: 'build',
    enforce: 'post',

    generateBundle(_, bundle) {
      if (!enabled) return;

      // Весь твой текущий код generateBundle
      // оставляем без изменений
    }
  };
}

// =====================================================
// Vite configuration
// =====================================================

export default defineConfig(({ mode }) => {
  const isModx = mode === 'modx';

  return {
    base: './',

    appType: 'mpa',

    plugins: [
      htmlPartials(),
      webp(),
      modxPaths(isModx)
    ],

    build: {
      outDir: 'production/dist',
      emptyOutDir: true,
      assetsDir: 'assets',

      rollupOptions: {
        input: htmlInputs,

        output: {
          entryFileNames: (chunkInfo) =>
            `${ASSET_PREFIX}js/${formatAssetName(chunkInfo.name)}.js`,

          chunkFileNames: (chunkInfo) =>
            `${ASSET_PREFIX}js/${formatAssetName(chunkInfo.name)}.js`,

          assetFileNames: assetFileName
        }
      }
    }
  };
});
