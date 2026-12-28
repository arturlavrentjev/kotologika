import { notFoundUrl } from './routes.js';
import { items, bodyHtml } from './solutions-data.js';

const params = new URLSearchParams(location.search);
// «id» оставлен для старых ссылок
const id = params.get('solution') ?? params.get('id');
const item = items.find(entry => entry.id === id);
const $ = selector => document.querySelector(selector);

if (item) {
  document.title = `${item.title} — Котологика`;
  $('#crumb-current').textContent = item.crumb || item.title;
  $('#solution-title').textContent = item.heading || item.title;
  // у hero-картинки свой фон, остальные — прозрачные и лежат на голубой подложке
  $('#solution-image').src = item.hero || item.image;
  $('#solution-image').decoding = 'async';
  $('#solution-image').fetchPriority = 'high';
  $('#solution-image').alt = item.title;
  // пробелы в имени файла ломают srcset
  $('#solution-cover').srcset = item.cover.replace(/ /g, '%20');
  $('#solution-body').innerHTML = bodyHtml(item);
  $('#solution-request').dataset.request = item.title;
} else {
  location.replace(notFoundUrl);
}
