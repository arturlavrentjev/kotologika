import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const projectRoot = dirname(fileURLToPath(import.meta.url));
const partialsRoot = resolve(projectRoot, 'src/partials');
const htmlInputs = Object.fromEntries(
  readdirSync(projectRoot, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.html'))
    .map(entry => [entry.name.slice(0, -5), resolve(projectRoot, entry.name)])
);
const includePattern = /<!--\s*@include\s+([a-zA-Z0-9_./-]+\.html)\s*-->/g;

function htmlPartials() {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      // order: 'pre' — чтобы Vite обработал пути к картинкам внутри partials
      order: 'pre',
      async handler(html) {
      const includes = [...html.matchAll(includePattern)];
      const partials = await Promise.all(includes.map(async ([, partial]) => {
        const path = resolve(partialsRoot, partial);
        if (!path.startsWith(`${partialsRoot}${sep}`)) {
          throw new Error(`HTML partial is outside the partials directory: ${partial}`);
        }
        return readFile(path, 'utf8');
      }));

      let index = 0;
      return html.replace(includePattern, () => partials[index++]);
      }
    }
  };
}

export default defineConfig({
  base: './',
  appType: 'mpa', // чтобы dev и preview отдавали 404, а не главную
  plugins: [htmlPartials()],
  build: {
    rolldownOptions: {
      input: htmlInputs
    }
  }
});
