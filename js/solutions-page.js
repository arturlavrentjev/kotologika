import { nbsp } from './typography.js';
import { items } from './solutions-data.js';
import { solutionUrl } from './routes.js';

const root = document.querySelector('#solutions-catalog');
if (root) {
  root.innerHTML = items.map((item, index) => `
    <article class="solution-card">
      <div class="solution-card-image">
        <img src="${item.cover}" alt="" width="504" height="352" loading="lazy" decoding="async">
      </div>
      <div class="solution-card-body">
          <h3>${item.title}</h3><p>${nbsp(item.desc)}</p>
        <a class="btn" href="${solutionUrl(item.id)}">Подробнее</a>
      </div>
    </article>`).join('');
}
