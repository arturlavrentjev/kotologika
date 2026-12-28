// Сборка под MODX: переписывает ссылки в HTML и останавливает сборку, если что-то пропущено.
// Номера ресурсов задаются в файле .env.modx
const REQUIRED = ['MODX_SOLUTIONS_ID', 'MODX_SOLUTION_ID', 'MODX_404_ID'];

export default function modx({ env, assetPrefix }) {
  const missing = REQUIRED.filter(name => !/^\d+$/.test(env[name] ?? ''));
  if (missing.length) {
    throw new Error(`Впишите номера ресурсов MODX в .env.modx: ${missing.join(', ')}`);
  }

  const link = id => `[[~${id}]]`;
  const pages = {
    index: '[[++site_url]]',
    solutions: link(env.MODX_SOLUTIONS_ID),
    solution: link(env.MODX_SOLUTION_ID),
    404: link(env.MODX_404_ID)
  };

  // Адреса для ссылок, которые создаёт JavaScript
  const routes = `<script>window.ROUTES=${JSON.stringify({
    solution: pages.solution,
    notFound: pages[404]
  })}</script>`;

  const rewrite = value => {
    const asset = value.match(/^(?:\.\/)?assets\/kotologika\/assets\/(.*)$/);
    if (asset) return `[[++site_url]]${assetPrefix}${asset[1]}`;

    if (value === './') return pages.index;

    const page = value.match(/^(?:\.\/)?(index|solutions|solution|404)(?:\.html)?$/);
    return page ? pages[page[1]] : value;
  };

  return {
    name: 'modx',
    apply: 'build',
    enforce: 'post',

    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== 'asset' || !file.fileName.endsWith('.html')) continue;

        const html = String(file.source)
          .replace(/(\s(?:href|src|poster)=")([^"]*)"/g, (match, attr, value) => `${attr}${rewrite(value)}"`)
          .replace('</head>', () => `  ${routes}\n</head>`);

        const left = [...html.matchAll(/\s(?:href|src|poster)="((?:\.{1,2}\/|assets\/)[^"]*|[^":]*\.html[^"]*)"/g)];
        if (left.length) {
          this.error(`${file.fileName}: не переписаны пути ${left.map(m => m[1]).join(', ')}`);
        }

        file.source = html;
      }
    }
  };
}
