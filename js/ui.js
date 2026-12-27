(() => {
    'use strict';

    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');
    const setMenu = open => {
        nav.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    };
    menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', event => {
        if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') setMenu(false);
    });
    matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));

    const contactForm = document.querySelector('.contact-form');
    contactForm?.addEventListener('submit', event => {
        event.preventDefault();
        contactForm.querySelector('output').textContent = 'Отправка заявок пока не подключена.';
    });

    const faqToggle = document.querySelector('.faq-toggle');
    const faqMore = document.querySelector('.faq-more');
    faqToggle?.addEventListener('click', () => {
        const shouldExpand = faqToggle.getAttribute('aria-expanded') !== 'true';
        faqMore.hidden = !shouldExpand;
        faqToggle.setAttribute('aria-expanded', String(shouldExpand));
        faqToggle.innerHTML = shouldExpand ? 'Свернуть' : '<span>Показать все<span class="mobile-only"> вопросы</span></span>';
        // после сворачивания не оставляем пользователя ниже блока вопросов
        if (!shouldExpand) faqToggle.scrollIntoView({ block: 'center' });
    });

    const galleryDialog = document.querySelector('.gallery-lightbox');
    if (galleryDialog) {
        const galleryPreview = galleryDialog.querySelector('img');
        document.querySelectorAll('.gallery-photo').forEach(photo => {
            photo.addEventListener('click', () => {
                const image = photo.querySelector('img');
                galleryPreview.src = image.src;
                galleryPreview.alt = image.alt;
                galleryDialog.showModal();
            });
        });
        document.querySelector('.gallery-close').addEventListener('click', () => galleryDialog.close());
        galleryDialog.addEventListener('click', event => {
            if (event.target === galleryDialog) galleryDialog.close();
        });
    }
})();

// Год в копирайте берётся из даты на устройстве; 2026 в разметке — запасной вариант без JS
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
