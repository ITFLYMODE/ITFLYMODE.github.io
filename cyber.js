/* ============================================================
   ITFLYMODE — CYBER EFFECTS v2 (NETRUNNER / DEDSEC)
   ============================================================ */
(function () {
    let elements = [];
    let preloadShown = false;
    let hackEl = null;
    let hackBound = false;

    function clearCyber() {
        elements.forEach(el => el.remove());
        elements = [];
        hackEl = null;

        const title = document.querySelector('header .site-title');
        if (title) {
            title.classList.remove('cy-glitch');
            title.removeAttribute('data-text');
        }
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

        hackEl = document.createElement('div');
        hackEl.className = 'cy-hack';
        hackEl.textContent = 'BREACHING...';
        document.body.appendChild(hackEl);
        elements.push(hackEl);

        if (!hackBound) {
            hackBound = true;
            document.addEventListener('click', (e) => {
                if (document.documentElement.getAttribute('data-theme') !== 'cyber') return;
                if (!hackEl) return;
                if (e.target.closest('a, button, input, textarea, .donate-button, .btn, .social-link, .logo')) return;
                hackEl.classList.add('on');
                hackEl.textContent = 'BREACHING...';
                setTimeout(() => { hackEl.textContent = 'ACCESS GRANTED'; }, 500);
                setTimeout(() => { hackEl.classList.remove('on'); }, 1100);
            });
        }
    }

    window.__cyberInit = initCyber;
    window.__cyberClear = clearCyber;
    document.addEventListener('DOMContentLoaded', initCyber);
})();

/* ============================================================
   ITFLYMODE — CYBER v3: серийники, статусы, HUD, вспышка
   ============================================================ */
(function () {
    let flashEl = null;
    let flashBound = false;

    function isCyber() {
        return document.documentElement.getAttribute('data-theme') === 'cyber';
    }

    function cleanup() {
        document.querySelectorAll(
            '.cy-level, .cy-sysstatus, .cy-sn, .cy-status, .cy-brackets, .cy-flash'
        ).forEach(el => el.remove());

        document.querySelectorAll('.section h1, .section h2').forEach(h => {
            h.removeAttribute('data-sub');
        });

        document.querySelectorAll('nav a').forEach(a => {
            a.classList.remove('active');
            a.removeAttribute('aria-current');
        });

        flashEl = null;
    }

    function decorateCards() {
        if (!isCyber()) return;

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
            if (!sec.querySelector('.cy-brackets')) {
                const br = document.createElement('div');
                br.className = 'cy-brackets';
                sec.appendChild(br);
            }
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
        if (!isCyber()) return;
        if (flashEl) return;
        flashEl = document.createElement('div');
        flashEl.className = 'cy-flash';
        document.body.appendChild(flashEl);

        if (!flashBound) {
            flashBound = true;
            document.addEventListener('click', (e) => {
                if (!isCyber()) return;
                if (!flashEl) return;
                if (e.target.closest('a, button, input, textarea, .btn, .social-link, .logo, .donate-button')) return;
                flashEl.classList.add('on');
                setTimeout(() => flashEl.classList.remove('on'), 100);
            });
        }
    }

    function run() {
        if (!isCyber()) {
            cleanup();
            return;
        }
        decorateCards();
        decorateSections();
        addLevelBadge();
        addSysStatus();
        markActiveNav();
        addFlash();
    }

    document.addEventListener('DOMContentLoaded', run);
    window.addEventListener('load', run);

    new MutationObserver(run).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
})();

/* ============================================================
   ITFLYMODE — Хабр: оригинальный логотип в циане (кибер-тема)
   ============================================================ */
(function () {
    const HABR_CYAN = 'https://cdn.simpleicons.org/habr/22e6ff';
    const HABR_ORIG = 'https://cdn.simpleicons.org/habr/333333';

    function isCyber() {
        return document.documentElement.getAttribute('data-theme') === 'cyber';
    }

    function paintHabr() {
        const img = document.querySelector('.social-link.habr .social-icon-img');
        if (!img) return;

        if (isCyber()) {
            if (img.dataset.cyberPainted !== '1') {
                img.dataset.origSrc = img.getAttribute('src') || HABR_ORIG;
                img.dataset.cyberPainted = '1';
            }
            img.src = HABR_CYAN;
        } else if (img.dataset.cyberPainted === '1') {
            img.src = img.dataset.origSrc || HABR_ORIG;
            delete img.dataset.cyberPainted;
        }
    }

    document.addEventListener('DOMContentLoaded', paintHabr);
    window.addEventListener('load', paintHabr);

    new MutationObserver(paintHabr).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
})();

/* ============================================================
   ITFLYMODE — CYBER HACK TERMINAL (экран взлома под статистикой)
   ============================================================ */
(function () {
    let termEl = null;
    let timer = null;
    let lineIndex = 0;

    const LOG_LINES = [
        '<span class="cy-dim">[sys]</span> init <span class="cy-cmd">netrunner</span> session... <span class="cy-ok">OK</span>',
        '<span class="cy-dim">[net]</span> target: <span class="cy-cmd">itflymode.github.io</span>',
        '<span class="cy-dim">[spi]</span> bus 0x1A handshake... <span class="cy-ok">200</span>',
        '<span class="cy-warn">[warn]</span> firewall detected // bypassing...',
        '<span class="cy-dim">[mcu]</span> flash <span class="cy-cmd">STM32F4</span> @ 168MHz <span class="cy-ok">OK</span>',
        '<span class="cy-dim">[mcu]</span> esp32 wifi sniff <span class="cy-ok">CONNECTED</span>',
        '<span class="cy-dim">[pkg]</span> inject <span class="cy-cmd">firmware.bin</span> -> 0x08004000',
        '<span class="cy-dim">[pcb]</span> trace check: GND/VCC/SPI/I2C <span class="cy-ok">PASS</span>',
        '<span class="cy-dim">[git]</span> pull <span class="cy-cmd">ITFLYMODE/repos</span> ... <span class="cy-ok">SYNC</span>',
        '<span class="cy-dim">[qa]</span> logic analyzer capture... <span class="cy-ok">DONE</span>',
        '<span class="cy-warn">[hack]</span> breaching /api/stats... <span class="cy-ok">99%</span>',
        '<span class="cy-dim">[sys]</span> trace blocked // proxy <span class="cy-cmd">0x7F</span> <span class="cy-ok">ACTIVE</span>',
        '<span class="cy-dim">[c]</span> compile <span class="cy-cmd">main.c</span> -O2 -Wall... <span class="cy-ok">0 ERR</span>',
        '<span class="cy-dim">[cpp]</span> link <span class="cy-cmd">drivers/*.o</span>... <span class="cy-ok">LINKED</span>',
        '<span class="cy-warn">[hack]</span> decrypting skill matrix... <span class="cy-ok">ROOT</span>',
        '<span class="cy-dim">[sys]</span> connection stable // IP 10.0.0.7'
    ];

    function isCyber() {
        return document.documentElement.getAttribute('data-theme') === 'cyber';
    }

    function makeLine() {
        const line = document.createElement('div');
        line.className = 'cy-term-line';
        line.innerHTML = LOG_LINES[lineIndex % LOG_LINES.length];
        lineIndex++;
        return line;
    }

    function startTerminal() {
        if (!isCyber()) return;
        if (termEl) return;

        const section = document.getElementById('statsSection');
        if (!section) return;

        termEl = document.createElement('div');
        termEl.className = 'cy-terminal';
        termEl.innerHTML = `
            <div class="cy-term-corner tl"></div>
            <div class="cy-term-corner tr"></div>
            <div class="cy-term-corner bl"></div>
            <div class="cy-term-corner br"></div>
            <div class="cy-term-scan"></div>
            <div class="cy-term-head">
                <span><span class="cy-term-dot"></span>// BREACHING NODE_0x7F</span>
                <span class="cy-term-status">ROOT ACCESS: ACTIVE</span>
            </div>
            <div class="cy-term-body"></div>
        `;

        section.appendChild(termEl);
        const body = termEl.querySelector('.cy-term-body');

        for (let i = 0; i < 5; i++) {
            body.appendChild(makeLine());
        }

        timer = setInterval(() => {
            if (!isCyber() || !termEl) return;
            const line = makeLine();
            body.appendChild(line);
            while (body.children.length > 8) {
                body.removeChild(body.firstChild);
            }
        }, 750);
    }

    function stopTerminal() {
        if (timer) { clearInterval(timer); timer = null; }
        if (termEl) { termEl.remove(); termEl = null; }
    }

    function run() {
        if (isCyber()) startTerminal();
        else stopTerminal();
    }

    document.addEventListener('DOMContentLoaded', run);
    window.addEventListener('load', run);

    new MutationObserver(run).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
})();