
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

function modxPaths() {
  return {
    name: 'modx-paths',
    apply: 'build',
    enforce: 'post',

    generateBundle(_, bundle) {
      // Расширения ресурсов
      const assetExtensions = [
        'png', 'jpg', 'jpeg', 'webp', 'gif',
        'svg', 'avif', 'ico', 'bmp',
        'mp4', 'webm', 'mov',
        'woff', 'woff2', 'ttf', 'otf', 'eot',
        'pdf'
      ].join('|');

      const extensionsPattern = new RegExp(
        `\\.(${assetExtensions})(?:[?#][^"'\\x60]*)?`,
        'i'
      );

      for (const file of Object.values(bundle)) {
        if (file.type !== 'asset') continue;

        const fileName = file.fileName.toLowerCase();

        if (!/\.(html|js|mjs)$/.test(fileName)) continue;

        let content = String(file.source);

        // ---------------------------------------------
        // HTML
        // ---------------------------------------------

        if (fileName.endsWith('.html')) {

          // Пути к ресурсам
          content = content.replace(
            /(["'])\.?\/?assets\/kotologika\/assets\//g,
            `$1[[++site_url]]${ASSET_PREFIX}`
          );

          // Главная страница
          content = content.replace(
            /(["'])\.\/index\.html(?=[#?"'])/g,
            '$1[[++site_url]]'
          );

          // Страница решений
          content = content.replace(
            /(["'])\.\/solutions\.html(?=[#?"'])/g,
            '$1[[~ID_РЕСУРСА_РЕШЕНИЙ]]'
          );

          // Страница отдельного решения
          content = content.replace(
            /(["'])\.\/solution\.html(?=[#?"'])/g,
            '$1[[~ID_РЕСУРСА_РЕШЕНИЯ]]'
          );
        }

        // ---------------------------------------------
        // JAVASCRIPT
        // ---------------------------------------------

        else if (/\.(js|mjs)$/.test(fileName)) {
          // Заменяем абсолютные и относительные пути
          // к ресурсам, которые Vite уже сформировал.

          content = content.replace(
            /(["'`])((?:https?:\/\/[^"'`]+)?\/?assets\/kotologika\/assets\/)([^"'`]+)\1/g,
            (match, quote, prefix, rest) => {
              return `${quote}${ASSET_URL}${rest}${quote}`;
            }
          );

          // Обрабатываем относительные URL, сформированные Vite
          content = content.replace(
            /(["'`])(\.\.?\/[^"'`]*\/assets\/kotologika\/assets\/[^"'`]*)\1/g,
            (match, quote, path) => {
              return `${quote}${ASSET_URL}${path.split('/assets/kotologika/assets/').pop()}${quote}`;
            }
          );
        }

        file.source = content;
      }
    }
  };
}

// =====================================================
// Vite configuration
// =====================================================

export default defineConfig({
  base: './',

  appType: 'mpa',

  plugins: [
    htmlPartials(),
    modxPaths()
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
});
