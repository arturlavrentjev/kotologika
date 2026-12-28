
(() => {
    'use strict';

    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');

    const setMenu = open => {
        if (!nav || !menuToggle) return;

        nav.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };

    menuToggle?.addEventListener('click', () => {
        setMenu(!nav.classList.contains('open'));
    });

    nav?.addEventListener('click', event => {
        if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') setMenu(false);
    });

    matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));

    // Плавная прокрутка по якорям без изменения URL
    document.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');

        if (!link) return;

        const targetId = link.getAttribute('href').slice(1);
        if (!targetId) return;

        let target;

        try {
            target = document.getElementById(decodeURIComponent(targetId));
        } catch {
            return;
        }

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

        // Закрываем мобильное меню
        if (nav?.classList.contains('open')) {
            setMenu(false);
        }
    });

    // Форма обратной связи
    const contactForm = document.querySelector('.contact-form');

    contactForm?.addEventListener('submit', event => {
        event.preventDefault();
        contactForm.querySelector('output').textContent = 'Отправка заявок пока не подключена.';
    });

    // FAQ
    const faqToggle = document.querySelector('.faq-toggle');
    const faqMore = document.querySelector('.faq-more');

    faqToggle?.addEventListener('click', () => {
        if (!faqMore) return;

        const shouldExpand = faqToggle.getAttribute('aria-expanded') !== 'true';

        faqMore.hidden = !shouldExpand;
        faqToggle.setAttribute('aria-expanded', String(shouldExpand));
        faqToggle.innerHTML = shouldExpand
            ? 'Свернуть'
            : '<span>Показать все<span class="mobile-only"> вопросы</span></span>';

        // После сворачивания возвращаем пользователя к кнопке
        if (!shouldExpand) {
            faqToggle.scrollIntoView({
                block: 'center',
                behavior: 'smooth'
            });
        }
    });

    // Галерея
    const galleryDialog = document.querySelector('.gallery-lightbox');

    if (galleryDialog) {
        const galleryPreview = galleryDialog.querySelector('img');

        document.querySelectorAll('.gallery-photo').forEach(photo => {
            photo.addEventListener('click', () => {
                const image = photo.querySelector('img');

                if (!image || !galleryPreview) return;

                galleryPreview.src = image.src;
                galleryPreview.alt = image.alt;
                galleryDialog.showModal();
            });
        });

        document.querySelector('.gallery-close')?.addEventListener('click', () => {
            galleryDialog.close();
        });

        galleryDialog.addEventListener('click', event => {
            if (event.target === galleryDialog) {
                galleryDialog.close();
            }
        });
    }
})();

// Год в копирайте берётся из даты на устройстве;
// 2026 в разметке — запасной вариант без JS
document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
});
