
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

    // Переходы к разделам без «#» в ссылках и в адресе: раздел указан в data-scroll
    const STORAGE_KEY = 'scrollTo';
    const normalizePath = path => path.replace(/index\.html$/, '');
    const scrollToSection = (id, behavior) => {
        const target = document.getElementById(id);
        target?.scrollIntoView({ behavior, block: 'start' });
        return Boolean(target);
    };

    // Слушаем на window: к этому моменту окно заявки уже могло отменить переход
    window.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0
            || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const link = event.target.closest('a[data-scroll]');
        if (!link) return;

        const id = link.dataset.scroll;
        const samePage = normalizePath(new URL(link.href).pathname) === normalizePath(location.pathname);

        if (samePage && scrollToSection(id, 'smooth')) {
            event.preventDefault();
            return;
        }

        // Другая страница: запоминаем раздел и даём ссылке открыть главную
        try { sessionStorage.setItem(STORAGE_KEY, id); } catch { /* хранилище недоступно */ }
    });

    const openSection = () => {
        let id = null;
        try {
            id = sessionStorage.getItem(STORAGE_KEY);
            sessionStorage.removeItem(STORAGE_KEY);
        } catch { /* хранилище недоступно */ }

        // Старые ссылки и закладки с «#» тоже открываем, а якорь из адреса убираем
        if (location.hash) {
            id = location.hash.slice(1);
            history.replaceState(history.state, '', location.pathname + location.search);
        }

        if (id) scrollToSection(id, 'instant');
    };

    if (document.readyState === 'complete') openSection();
    else window.addEventListener('load', openSection, { once: true });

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

// После загрузки страницы догружаем остальные картинки в фоне,
// чтобы при прокрутке они уже были на месте. В режиме экономии трафика не трогаем
const preloadImages = () => {
    if (navigator.connection?.saveData) return;
    document.querySelectorAll('img[loading="lazy"]').forEach(image => {
        image.loading = 'eager';
    });
};

if (document.readyState === 'complete') preloadImages();
else window.addEventListener('load', preloadImages, { once: true });
