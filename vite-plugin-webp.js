import sharp from 'sharp';

// При сборке превращает PNG и JPG в WebP и исправляет ссылки на них.
// Исходники не меняются, в dev-режиме работают оригиналы.
export default function webp({ quality = 80, maxSize = 1600 } = {}) {
  return {
    name: 'images-to-webp',
    apply: 'build',
    enforce: 'post',

    async generateBundle(_, bundle) {
      const renamed = [];

      for (const [key, file] of Object.entries(bundle)) {
        if (file.type !== 'asset' || !/\.(png|jpe?g)$/i.test(file.fileName)) continue;

        const source = await sharp(file.source)
          .rotate()
          .resize({ width: maxSize, height: maxSize, fit: 'inside', withoutEnlargement: true })
          .webp({ quality })
          .toBuffer();

        let fileName = file.fileName.replace(/\.(png|jpe?g)$/i, '.webp');
        // Не затираем WebP, который уже лежит в проекте под тем же именем
        if (bundle[fileName]) fileName = file.fileName.replace(/\.(png|jpe?g)$/i, '-$1.webp');

        this.emitFile({ type: 'asset', fileName, source });
        delete bundle[key];
        renamed.push([file.fileName.split('/').pop(), fileName.split('/').pop()]);
      }

      for (const file of Object.values(bundle)) {
        const field = file.type === 'chunk' ? 'code' : 'source';
        if (!/\.(html|css|js)$/.test(file.fileName)) continue;

        let text = String(file[field]);
        for (const [from, to] of renamed) text = text.replaceAll(`/${from}`, `/${to}`);
        if (text !== String(file[field])) file[field] = text;
      }
    }
  };
}
