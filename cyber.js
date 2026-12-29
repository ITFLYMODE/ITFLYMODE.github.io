/* ============================================================
   ITFLYMODE — CYBER EFFECTS v2 (NETRUNNER / DEDSEC)
   ============================================================ */
(function () {
    let elements = [];
    let preloadShown = false;

    function clearCyber() {
        elements.forEach(el => el.remove());
        elements = [];
    }

    function showPreload() {
        if (preloadShown) return;
        preloadShown = true;
        const pre = document.createElement('div');
        pre.className = 'cy-preload';
        pre.innerHTML = `
            <div class="cy-preload-text">BREACHING...</div>
            <div class="cy-preload-bar"><i></i></div>
        `;
        document.body.appendChild(pre);
        setTimeout(() => pre.classList.add('hide'), 1300);
        setTimeout(() => pre.remove(), 1800);
    }

    function initCyber() {
        if (document.documentElement.getAttribute('data-theme') !== 'cyber') return;
        if (elements.length) return;

        showPreload();

        const scan = document.createElement('div');
        scan.className = 'cy-scanline';
        document.body.appendChild(scan);
        elements.push(scan);

        const wires = document.createElement('div');
        wires.className = 'cy-wires';
        wires.innerHTML = `
          <svg viewBox="0 0 1440 900" preserveAspectRatio="none">
            <path d="M0,120 C300,200 400,60 720,180 S1200,80 1440,220"/>
            <path d="M0,780 C280,700 520,860 760,760 S1180,880 1440,740"/>
            <path d="M120,0 C200,300 60,520 180,900"/>
            <path d="M1320,0 C1240,280 1380,540 1260,900"/>
          </svg>`;
        document.body.appendChild(wires);
        elements.push(wires);

        const hud = document.createElement('div');
        hud.className = 'cy-hud';
        hud.innerHTML = '<i></i><i></i><i></i><i></i>';
        document.body.appendChild(hud);
        elements.push(hud);

        const top = document.createElement('div');
        top.className = 'cy-topbar';
        top.innerHTML = `
          <span>ENGINEER // NETRUNNER</span>
          <span>NET://CONNECTED <span class="cy-blink">●</span> 2077</span>
          <span>IP: 10.0.0.7 <span class="cy-blink">▮</span></span>`;
        document.body.appendChild(top);
        elements.push(top);

        const title = document.querySelector('header .site-title');
        if (title && !title.classList.contains('cy-glitch')) {
            title.classList.add('cy-glitch');
            title.setAttribute('data-text', title.textContent.trim());
        }

        document.querySelectorAll('.section').forEach(sec => {
            if (!sec.querySelector('.cy-scan')) {
                const s = document.createElement('div');
                s.className = 'cy-scan';
                sec.appendChild(s);
                elements.push(s);
            }
            if (!sec.querySelector('.cy-holo')) {
                const h = document.createElement('div');
                h.className = 'cy-holo';
                sec.appendChild(h);
                elements.push(h);
            }
        });

        const hack = document.createElement('div');
        hack.className = 'cy-hack';
        hack.textContent = 'BREACHING...';
        document.body.appendChild(hack);
        elements.push(hack);

        document.addEventListener('click', (e) => {
            if (document.documentElement.getAttribute('data-theme') !== 'cyber') return;
            if (e.target.closest('a, button, input, textarea, .donate-button, .btn, .social-link, .logo')) return;
            hack.classList.add('on');
            hack.textContent = 'BREACHING...';
            setTimeout(() => { hack.textContent = 'ACCESS GRANTED'; }, 500);
            setTimeout(() => { hack.classList.remove('on'); }, 1100);
        });
    }

    window.__cyberInit = initCyber;
    window.__cyberClear = clearCyber;
    document.addEventListener('DOMContentLoaded', initCyber);
})();

/* ============================================================
   ITFLYMODE — CYBER v3: серийники, статусы, HUD, вспышка
   ============================================================ */
(function () {
    function isCyber() {
        return document.documentElement.getAttribute('data-theme') === 'cyber';
    }

    function decorateCards() {
        if (!isCyber()) return;

        // серийный номер + полоса статуса на карточках
        document.querySelectorAll('.project-card, .product-card, .article-card').forEach((card, i) => {
            if (!card.querySelector('.cy-sn')) {
                const sn = document.createElement('span');
                sn.className = 'cy-sn';
                sn.textContent = 'SN: 0x' + (0x7F00 + i * 17).toString(16).toUpperCase();
                card.appendChild(sn);
            }
            if (!card.querySelector('.cy-status')) {
                const st = document.createElement('div');
                st.className = 'cy-status';
                // статус по бейджу
                const badge = card.querySelector('.product-badge');
                let state = 'online';
                let label = 'ONLINE';
                if (badge) {
                    const t = badge.textContent.toLowerCase();
                    if (t.includes('нет')) { state = 'offline'; label = 'OFFLINE'; }
                    else if (t.includes('разработ') || t.includes('услуг')) { state = 'test'; label = 'TEST'; }
                }
                st.dataset.state = state;
                st.textContent = label;
                card.appendChild(st);
            }
        });
    }

    function decorateSections() {
        if (!isCyber()) return;

        document.querySelectorAll('.section').forEach((sec, i) => {
            // уголки-скобки
            if (!sec.querySelector('.cy-brackets')) {
                const br = document.createElement('div');
                br.className = 'cy-brackets';
                sec.appendChild(br);
            }
            // техно-подписи к заголовкам
            sec.querySelectorAll('h1, h2').forEach(h => {
                if (!h.dataset.sub) {
                    h.dataset.sub = '// MODULE ' + String(i + 1).padStart(2, '0') + '  // STATUS: ACTIVE';
                }
            });
        });
    }

    function addLevelBadge() {
        if (!isCyber()) return;
        const header = document.querySelector('header');
        if (!header || header.querySelector('.cy-level')) return;
        const lvl = document.createElement('div');
        lvl.className = 'cy-level';
        lvl.textContent = 'LVL 07 // NETRUNNER';
        header.appendChild(lvl);
    }

    function addSysStatus() {
        if (!isCyber()) return;
        const footer = document.querySelector('footer');
        if (!footer || footer.querySelector('.cy-sysstatus')) return;
        const s = document.createElement('span');
        s.className = 'cy-sysstatus';
        s.innerHTML = 'SYS: <b>OK</b> &nbsp;|&nbsp; CPU: <b>42°C</b> &nbsp;|&nbsp; NET: <b>STABLE</b>';
        footer.appendChild(s);
    }

    function markActiveNav() {
        if (!isCyber()) return;
        const path = location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('nav a').forEach(a => {
            const href = a.getAttribute('href') || '';
            if (href === path || (path === '' && href === 'index.html')) {
                a.classList.add('active');
                a.setAttribute('aria-current', 'page');
            }
        });
    }

    function addFlash() {
        if (document.querySelector('.cy-flash')) return;
        const f = document.createElement('div');
        f.className = 'cy-flash';
        document.body.appendChild(f);

        document.addEventListener('click', (e) => {
            if (!isCyber()) return;
            if (e.target.closest('a, button, input, textarea, .btn, .social-link, .logo, .donate-button')) return;
            f.classList.add('on');
            setTimeout(() => f.classList.remove('on'), 100);
        });
    }

    function run() {
        if (!isCyber()) return;
        decorateCards();
        decorateSections();
        addLevelBadge();
        addSysStatus();
        markActiveNav();
        addFlash();
    }

    document.addEventListener('DOMContentLoaded', run);
    window.addEventListener('load', run);

    // при переключении темы
    new MutationObserver(run).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
})();

/* ============================================================
   ITFLYMODE — Хабр: перекраска в циан в кибер-теме
   ============================================================ */
(function () {
    function paintHabr() {
        if (document.documentElement.getAttribute('data-theme') !== 'cyber') return;
        const img = document.querySelector('.social-link.habr .social-icon-img');
        if (!img) return;
        // Если ещё не заменили — подменяем на data-URI SVG в цвете cyan
        if (img.dataset.cyberPainted === '1') return;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20"><path fill="#22e6ff" d="M0 0h24v24H0z" fill-opacity="0"/><path fill="#22e6ff" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.6 0 12 0zm4.9 18.3h-2.3v-4.4c0-1.1-.4-1.8-1.4-1.8-.8 0-1.2.5-1.4 1.1-.1.2-.1.5-.1.7v4.4H9.4V5.7h2.3v4.6c.6-.9 1.6-1.5 2.9-1.5 2 0 3.3 1.3 3.3 4v5.5z"/></svg>`;
        img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
        img.dataset.cyberPainted = '1';
        img.style.filter = 'none';
    }

    document.addEventListener('DOMContentLoaded', paintHabr);
    window.addEventListener('load', paintHabr);

    new MutationObserver(paintHabr).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
})();