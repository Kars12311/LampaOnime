(function () {
    'use strict';

    if (window.lampa_onime_hub_init) return;
    window.lampa_onime_hub_init = true;

    const SOURCES = [
        {
            id: 'online_mod',
            title: 'Онлайн МОД',
            subtitle: 'HDRezka / Балансеры',
            matchText: ['онлайн мод', 'online mod', 'онлайн', 'rezka']
        },
        {
            id: 'modss',
            title: "MODS's",
            subtitle: 'Зеркала и потоки',
            matchText: ["mods's", 'modss', 'модс']
        },
        {
            id: 'showy',
            title: 'Showy',
            subtitle: 'Быстрый плеер',
            matchText: ['showy', 'шоуи']
        },
        {
            id: 'torrents',
            title: 'Торренты',
            subtitle: 'PubTorr + FreeTorr',
            matchText: ['торрент', 'torrent']
        },
        {
            id: 'onime',
            title: 'Onime',
            subtitle: 'Аниме-модуль',
            matchText: ['onime', 'онимэ', 'аниме']
        }
    ];

    function injectStyles() {
        if (document.getElementById('onime-hub-styles')) return;
        const style = document.createElement('style');
        style.id = 'onime-hub-styles';
        style.textContent = `
            .button--onime-hub {
                background: linear-gradient(135deg, #7c3aed, #a855f7) !important;
                color: #fff !important;
                font-weight: 700 !important;
                box-shadow: 0 4px 15px rgba(139, 92, 246, 0.35);
            }
            .button--onime-hub.focus,
            .button--onime-hub:hover {
                background: linear-gradient(135deg, #8b5cf6, #c084fc) !important;
                transform: scale(1.03);
            }
            .onime-hub-row {
                display: flex;
                flex-direction: row;
                flex-wrap: nowrap;
                gap: 12px;
                overflow-x: auto;
                padding: 10px 4px 16px 4px;
            }
            .onime-hub-card {
                min-width: 170px;
                flex: 1 0 auto;
                background: rgba(255, 255, 255, 0.08);
                border: 2px solid transparent;
                border-radius: 12px;
                padding: 14px 16px;
                cursor: pointer;
                transition: all 0.18s ease;
            }
            .onime-hub-card.focus,
            .onime-hub-card:hover {
                background: rgba(139, 92, 246, 0.25);
                border-color: #a855f7;
                transform: translateY(-2px);
            }
            .onime-hub-card__title {
                font-size: 1.15em;
                font-weight: 700;
                color: #fff;
                margin-bottom: 4px;
            }
            .onime-hub-card__sub {
                font-size: 0.85em;
                color: rgba(255, 255, 255, 0.65);
            }
        `;
        document.head.appendChild(style);
    }

    // Проверяем, является ли карточка аниме
    function isAnimeCard(movie) {
        if (!movie) return false;

        const genres = (movie.genres || []).map((g) => (g.name || g.title || '').toLowerCase());
        const keywords = ((movie.keywords && movie.keywords.results) || []).map((k) => (k.name || '').toLowerCase());
        const countries = (movie.production_countries || movie.origin_country || []).map((c) =>
            (typeof c === 'string' ? c : c.iso_3166_1 || c.name || '').toLowerCase()
        );

        const isAnimation = genres.some((g) => g.includes('мультфильм') || g.includes('animation') || g.includes('аниме') || g.includes('anime'));
        const hasAnimeTag = keywords.some((k) => k.includes('anime') || k.includes('аниме')) || genres.some((g) => g.includes('аниме'));
        const isAsianOrigin = countries.some((c) => ['jp', 'japan', 'япония', 'cn', 'china', 'китай', 'kr', 'korea'].includes(c));

        return hasAnimeTag || (isAnimation && isAsianOrigin);
    }

    // Ищем реальную кнопку нужного плагина в DOM карточки или в модалке «Смотреть»
    function triggerSourceAction(source, cardRoot) {
        const allButtons = Array.from(cardRoot.querySelectorAll('.full-start__button, .full-start-new__button, .selector'));
        const target = allButtons.find((btn) => {
            if (btn.classList.contains('button--onime-hub')) return false;
            const txt = (btn.textContent || '').trim().toLowerCase();
            return source.matchText.some((m) => txt.includes(m));
        });

        if (target) {
            target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            if (window.Lampa && window.Lampa.Controller) {
                $(target).trigger('hover:enter');
            }
            return;
        }

        // Если кнопки разнесены внутрь стандартной кнопки «Смотреть», открываем её
        const watchBtn = allButtons.find((btn) => {
            const txt = (btn.textContent || '').trim().toLowerCase();
            return txt.includes('смотреть') || txt.includes('онлайн');
        });

        if (watchBtn && window.Lampa) {
            $(watchBtn).trigger('hover:enter');
            setTimeout(() => {
                const modalItems = Array.from(document.querySelectorAll('.selectbox-item, .selector'));
                const modalMatch = modalItems.find((item) => {
                    const txt = (item.textContent || '').trim().toLowerCase();
                    return source.matchText.some((m) => txt.includes(m));
                });
                if (modalMatch) {
                    $(modalMatch).trigger('hover:enter');
                }
            }, 250);
        }
    }

    // Открываем горизонтальную панель со всеми расширениями в ряд
    function openOnimeHubModal(cardRoot) {
        if (!window.Lampa || !window.Lampa.Modal) return;

        const row = $('<div class="onime-hub-row"></div>');

        SOURCES.forEach((src) => {
            const item = $(`
                <div class="onime-hub-card selector">
                    <div class="onime-hub-card__title">${src.title}</div>
                    <div class="onime-hub-card__sub">${src.subtitle}</div>
                </div>
            `);

            item.on('hover:enter click', () => {
                window.Lampa.Modal.close();
                setTimeout(() => triggerSourceAction(src, cardRoot), 120);
            });

            row.append(item);
        });

        window.Lampa.Modal.open({
            title: 'Онимэ — выбор источника',
            html: row,
            size: 'large',
            onBack: () => {
                window.Lampa.Modal.close();
                window.Lampa.Controller.toggle('full_start');
            }
        });
    }

    function addOnimeButton(renderEl, movie) {
        if (!renderEl || !isAnimeCard(movie)) return;

        const root = renderEl[0] || renderEl;
        const buttonsContainer = root.querySelector('.full-start__buttons, .full-start-new__buttons');
        if (!buttonsContainer) return;

        if (buttonsContainer.querySelector('.button--onime-hub')) return;

        const btn = $(`
            <div class="full-start__button selector button--onime-hub">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="margin-right: 6px;">
                    <path d="M8 5v14l11-7z"/>
                </svg>
                <span>Онимэ</span>
            </div>
        `);

        btn.on('hover:enter click', () => {
            openOnimeHubModal(root);
        });

        // Ставим САМОЙ ПЕРВОЙ кнопкой в ряду (перед «Смотреть»)
        $(buttonsContainer).prepend(btn);
    }

    function init() {
        injectStyles();

        if (window.Lampa && window.Lampa.Listener) {
            window.Lampa.Listener.follow('full', (e) => {
                if (e.type === 'complite' || e.type === 'complete') {
                    const movie = e.data && e.data.movie;
                    const render = e.object && e.object.activity && e.object.activity.render();
                    setTimeout(() => addOnimeButton(render, movie), 200);
                }
            });
        }
    }

    if (window.appready) {
        init();
    } else if (window.Lampa && window.Lampa.Listener) {
        window.Lampa.Listener.follow('app', (e) => {
            if (e.type === 'ready') init();
        });
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }
})();