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