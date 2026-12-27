// Заставка с логотипом и появление блоков при прокрутке (GSAP + ScrollTrigger)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const preloader = document.querySelector('#preloader');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// Первый экран: проигрывается после заставки
function intro() {
    if (reduceMotion) return null;
    const targets = document.querySelectorAll('.hero-slide:first-child .hero, .hero-slide:first-child .hero-copy > *, .solution-view-hero, .solution-view h1, .solutions-catalog .section-heading, .not-found-art, .not-found-copy > *');
    if (!targets.length) return null;
    // Кнопки только проявляются: они прижаты к низу слайда и не должны двигаться.
    // CSS-переход на .btn мешает GSAP, поэтому на время анимации отключаем его
    gsap.set(targets, { transition: 'none' });
    return gsap.from(targets, { autoAlpha: 0, y: (i, el) => el.matches('.btn') ? 0 : 32, duration: .7, ease: 'power3.out', stagger: .12, paused: true, clearProps: 'transform,opacity,visibility,transition' });
}

async function hidePreloader(onDone) {
    if (!preloader) {
        onDone();
        return;
    }
    preloader.style.animation = 'none'; // скрипт работает, страховка не нужна

    const logo = preloader.querySelector('.preloader-logo');
    const bar = preloader.querySelector('.preloader-bar span');
    if (!reduceMotion) gsap.from(logo, { autoAlpha: 0, scale: .85, duration: .6, ease: 'back.out(1.7)' });
    const progress = gsap.to(bar, { scaleX: .85, duration: 2, ease: 'power1.out' });

    // Ждём только логотип и главное изображение первого экрана, а не все картинки сайта.
    // Нижние секции загружаются лениво и не должны задерживать старт страницы.
    const criticalImage = document.querySelector('.hero-slide:first-child img, #solution-image, .not-found-art');
    const criticalAssets = [logo, criticalImage].filter(Boolean);
    const decoded = Promise.all(criticalAssets.map(image =>
        image.decode ? image.decode().catch(() => {}) : Promise.resolve()
    ));
    await Promise.all([Promise.race([decoded, wait(1600)]), wait(650)]);

    progress.kill();
    gsap.timeline({ onComplete: () => preloader.remove() })
        .to(bar, { scaleX: 1, duration: .25 })
        .to(preloader, { autoAlpha: 0, duration: reduceMotion ? 0 : .5, ease: 'power2.inOut', onStart: onDone });
}

// Блоки плавно появляются, когда доходят до экрана
function reveal(selector, from = { y: 40 }) {
    const items = gsap.utils.toArray(selector);
    if (!items.length) return;
    // CSS-переходы на карточках мешают GSAP, поэтому на время анимации отключаем их
    gsap.set(items, { autoAlpha: 0, transition: 'none', ...from });
    ScrollTrigger.batch(items, {
        start: 'top 90%',
        once: true,
        onEnter: batch => gsap.to(batch, {
            autoAlpha: 1, x: 0, y: 0, scale: 1, duration: .8, ease: 'power3.out', stagger: .1, overwrite: true,
            clearProps: 'transform,opacity,visibility,transition'
        })
    });
}

const first = intro();
if (first) first.progress(0);
hidePreloader(() => first?.play());

// На телефоне сдвиг вбок выходит за край экрана и даёт горизонтальную прокрутку
const narrow = matchMedia('(max-width: 760px)').matches;
const sideways = x => narrow ? { y: 40 } : { x };

if (!reduceMotion) {
    reveal('main .section-heading:not(.solutions-catalog .section-heading)');
    reveal('#s1, #s2');
    reveal('.integration-copy', sideways(-40));
    reveal('.integration-visual', sideways(40));
    reveal('#clients h2, .client-card');
    reveal('.elma-copy > *, .elma-visual');
    reveal('.about-copy, .about-feature, .gallery-photo, .about-video, .about-award');
    reveal('.stack-section h2, .stack-libraries-heading, .stack-list li');
    reveal('.stack-languages li', { scale: .85 });
    reveal('.faq-section h2, .faq-inner > details');
    reveal('.contact-form > *:not(output)');
    reveal('.contact-mascot', { scale: .9 });
    reveal('.map-card', {}); // только прозрачность: у карточки свой transform
    reveal('.solutions-grid .solution-card');
    reveal('.solution-view-text > *, .solution-view-start');

    // высота страницы меняется, когда раскрывают вопросы: пересчитываем точки срабатывания
    document.addEventListener('toggle', () => ScrollTrigger.refresh(), true);
    document.querySelector('.faq-toggle')?.addEventListener('click', () => ScrollTrigger.refresh());
}
