import screenshot1 from '../assets/State=Screenshots 1.webp';
import screenshot2 from '../assets/State=Screenshots 2.webp';
import screenshot3 from '../assets/State=Screenshots 3.webp';

(() => {
    'use strict';

    const heroTrack = document.querySelector('.hero-track');
    const heroSlider = document.querySelector('.hero-slider');
    const heroSlides = [...document.querySelectorAll('.hero-slide')];
    const heroDots = [...document.querySelectorAll('.hero-dot')];
    let heroIndex = 0;
    let heroTimer;

    function showHeroSlide(index) {
        heroIndex = (index + heroSlides.length) % heroSlides.length;
        heroTrack.style.transform = `translateX(-${heroIndex * 100}%)`;
        heroDots.forEach((dot, dotIndex) => {
            const active = dotIndex === heroIndex;
            dot.classList.toggle('active', active);
            dot.setAttribute('aria-selected', String(active));
        });
    }

    function startHeroTimer() {
        clearInterval(heroTimer);
        heroTimer = setInterval(() => showHeroSlide(heroIndex + 1), 5000);
    }

    heroDots.forEach((dot, index) => dot.addEventListener('click', () => {
        showHeroSlide(index);
        startHeroTimer();
    }));
    // Пауза только при наведении мышью: на тач-экранах после тапа нет mouseleave
    heroSlider.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') clearInterval(heroTimer);
    });
    heroSlider.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse') startHeroTimer();
    });
    startHeroTimer();

    // Свайп пальцем: влево — следующий слайд (step = 1), вправо — предыдущий
    function onSwipe(element, callback, onStart = () => {}, onEnd = () => {}) {
        let start = null;
        element.addEventListener('pointerdown', event => {
            if (event.pointerType === 'mouse' || !event.isPrimary) return;
            start = { x: event.clientX, y: event.clientY };
            onStart();
        });
        element.addEventListener('pointerup', event => {
            if (!start || !event.isPrimary) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            start = null;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) callback(dx < 0 ? 1 : -1);
            onEnd();
        });
        // браузер забрал жест под вертикальную прокрутку
        element.addEventListener('pointercancel', () => {
            if (!start) return;
            start = null;
            onEnd();
        });
    }

    onSwipe(heroSlider, step => showHeroSlide(heroIndex + step),
        () => clearInterval(heroTimer), startHeroTimer);

    document.querySelectorAll('.carousel-control').forEach(button => {
        button.addEventListener('click', () => {
            const row = document.getElementById(button.dataset.scrollTarget);
            const card = row.querySelector('article');
            const gap = parseFloat(getComputedStyle(row).columnGap);
            const direction = button.dataset.direction === 'next' ? 1 : -1;
            row.scrollBy({
                left: direction * (card.getBoundingClientRect().width + gap),
                behavior: 'smooth'
            });
        });
    });

    const screenshotSlides = [
        [screenshot1, 'Отчёт по операциям и доставке ELMA365'],
        [screenshot2, 'Обзор операций ERP Hub в ELMA365'],
        [screenshot3, 'Карточка заказа и таблица ревизий ELMA365']
    ];
    let screenshot = document.querySelector('.elma-screenshot');
    const pagination = [...document.querySelectorAll('.elma-pagination button')];
    let screenshotRequest = 0;

    // Заранее загружаем все экраны, чтобы переключение не ждало сеть
    const preloaded = screenshotSlides.map(([src]) => Object.assign(new Image(), { src }));

    async function showScreenshot(index) {
        const next = (index + screenshotSlides.length) % screenshotSlides.length;
        const request = ++screenshotRequest;
        pagination.forEach((paginationButton, paginationIndex) => {
            paginationButton.setAttribute('aria-pressed', String(paginationIndex === next));
        });

        // Готовим новую картинку в стороне: старая видна, пока новая не декодирована
        const image = screenshot.cloneNode();
        image.loading = 'eager';
        image.src = screenshotSlides[next][0];
        image.alt = screenshotSlides[next][1];
        await image.decode().catch(() => {});

        // Пока грузили, могли выбрать другой слайд
        if (request !== screenshotRequest) return;
        screenshot.replaceWith(image);
        screenshot = image;
    }

    pagination.forEach((button, index) => button.addEventListener('click', () => showScreenshot(index)));

    onSwipe(document.querySelector('.elma-visual'), step => {
        const current = pagination.findIndex(button => button.getAttribute('aria-pressed') === 'true');
        showScreenshot(current + step);
    });
})();
