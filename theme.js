/* ============================================================
   ITFLYMODE — ПЕРЕКЛЮЧАТЕЛЬ ТЕМ: light → dark → cyber
   - При открытии сайта: light
   - Клик по лого: light → dark → cyber → light
   - Между страницами тема сохраняется (sessionStorage)
   ============================================================ */
(function () {
    const THEMES = ['light', 'dark', 'cyber'];
    const STORAGE_KEY = 'itflymode_theme';

    function applyTheme(name, save) {
        if (!THEMES.includes(name)) name = 'light';
        document.documentElement.setAttribute('data-theme', name);
        if (save) {
            try { sessionStorage.setItem(STORAGE_KEY, name); } catch (e) {}
        }
        if (name === 'cyber' && window.__cyberInit) window.__cyberInit();
        else if (name !== 'cyber' && window.__cyberClear) window.__cyberClear();
    }

    let saved = null;
    try { saved = sessionStorage.getItem(STORAGE_KEY); } catch (e) {}
    const initial = (saved && THEMES.includes(saved)) ? saved : 'light';
    applyTheme(initial, false);

    function bindLogo() {
        const logo = document.querySelector('header .logo') || document.querySelector('.logo');
        if (!logo) return;
        logo.style.cursor = 'pointer';
        logo.setAttribute('role', 'button');
        logo.setAttribute('aria-label', 'Переключить тему');
        logo.addEventListener('click', (e) => {
            e.preventDefault();
            const current = document.documentElement.getAttribute('data-theme') || 'light';
            const idx = THEMES.indexOf(current);
            const next = THEMES[(idx + 1) % THEMES.length];
            applyTheme(next, true);
        });
    }

    document.addEventListener('DOMContentLoaded', bindLogo);
    window.setTheme = (name) => applyTheme(name, true);
})();