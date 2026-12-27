/* ============================================================
   ITFLYMODE — фон (PCB + точки) + сетка + scroll-анимации + sticky
   + дорожки в кибер-теме (благородный красный + циан/маджента точки)
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

    /* ============================================================
       0. АНИМИРОВАННАЯ СЕТКА
       ============================================================ */

    const GRID_STEP = 56;

    function buildGrid(svgEl) {
        if (!svgEl) return;
        const NS = 'http://www.w3.org/2000/svg';

        let pool = [];
        let currentW = 0;
        let currentH = 0;
        let tickTimeout = null;

        function clearTimers() {
            if (tickTimeout) { clearTimeout(tickTimeout); tickTimeout = null; }
        }

        function getFreeLine() {
            for (let i = 0; i < pool.length; i++) {
                if (!pool[i].busy) return pool[i];
            }
            return null;
        }

        function animateItem(item, axis, ox, oy, delay) {
            const el = item.el;
            el.style.transformOrigin = `${ox}px ${oy}px`;
            const scaleStart = axis === 'h' ? 'scaleX(0)' : 'scaleY(0)';

            const drawDur = 400 + Math.random() * 350;
            const holdDur = 900 + Math.random() * 1600;
            const fadeDur = 400 + Math.random() * 300;

            setTimeout(() => {
                const appear = el.animate([
                    { opacity: 0, transform: scaleStart },
                    { opacity: 1, transform: 'scale(1)' }
                ], {
                    duration: drawDur,
                    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                    fill: 'forwards'
                });

                appear.onfinish = () => {
                    setTimeout(() => {
                        const fade = el.animate([
                            { opacity: 1, transform: 'scale(1)' },
                            { opacity: 0, transform: scaleStart }
                        ], {
                            duration: fadeDur,
                            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                            fill: 'forwards'
                        });
                        fade.onfinish = () => {
                            el.style.opacity = '0';
                            el.style.transform = '';
                            item.busy = false;
                        };
                    }, holdDur);
                };
            }, delay);
        }

        function spawnPatch() {
            const w = currentW;
            const h = currentH;
            if (!w || !h) return;

            const maxCols = Math.floor(w / GRID_STEP);
            const maxRows = Math.floor(h / GRID_STEP);
            if (maxCols < 1 || maxRows < 1) return;

            const patchW = Math.max(1, Math.min(
                3 + Math.floor(Math.random() * 3),
                maxCols
            ));
            const patchH = Math.max(1, Math.min(
                2 + Math.floor(Math.random() * 3),
                maxRows
            ));

            const cx = Math.floor(Math.random() * Math.max(1, maxCols - patchW + 1));
            const cy = Math.floor(Math.random() * Math.max(1, maxRows - patchH + 1));

            const x0 = cx * GRID_STEP;
            const y0 = cy * GRID_STEP;
            const x1 = (cx + patchW) * GRID_STEP;
            const y1 = (cy + patchH) * GRID_STEP;

            const ext = GRID_STEP * 0.55;
            const baseDelay = Math.random() * 100;

            for (let i = 0; i <= patchW; i++) {
                const item = getFreeLine();
                if (!item) break;
                const x = x0 + i * GRID_STEP;
                const yStart = Math.max(0, y0 - ext);
                const yEnd   = Math.min(h, y1 + ext);

                item.el.setAttribute('x1', x);
                item.el.setAttribute('y1', yStart);
                item.el.setAttribute('x2', x);
                item.el.setAttribute('y2', yEnd);
                item.busy = true;

                const fromTop = Math.random() > 0.5;
                const oy = fromTop ? yStart : yEnd;
                animateItem(item, 'v', x, oy, baseDelay + Math.random() * 200);
            }

            for (let j = 0; j <= patchH; j++) {
                const item = getFreeLine();
                if (!item) break;
                const y = y0 + j * GRID_STEP;
                const xStart = Math.max(0, x0 - ext);
                const xEnd   = Math.min(w, x1 + ext);

                item.el.setAttribute('x1', xStart);
                item.el.setAttribute('y1', y);
                item.el.setAttribute('x2', xEnd);
                item.el.setAttribute('y2', y);
                item.busy = true;

                const fromLeft = Math.random() > 0.5;
                const ox = fromLeft ? xStart : xEnd;
                animateItem(item, 'h', ox, y, baseDelay + Math.random() * 200);
            }
        }

        function startTick() {
            function tick() {
                spawnPatch();
                tickTimeout = setTimeout(tick, 280 + Math.random() * 380);
            }
            tickTimeout = setTimeout(tick, 300);
        }

        function setup() {
            clearTimers();

            const parent = svgEl.parentElement;
            if (!parent) return;
            const w = parent.clientWidth;
            const h = parent.clientHeight;
            if (!w || !h) return;
            if (w === currentW && h === currentH) return;

            currentW = w;
            currentH = h;

            svgEl.innerHTML = '';
            svgEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
            svgEl.setAttribute('preserveAspectRatio', 'none');
            pool = [];

            const poolSize = Math.min(400, Math.max(120, Math.floor((w * h) / 2500)));
            for (let i = 0; i < poolSize; i++) {
                const l = document.createElementNS(NS, 'line');
                l.style.opacity = '0';
                svgEl.appendChild(l);
                pool.push({ el: l, busy: false });
            }

            startTick();
        }

        let resizeTimer = null;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(setup, 200);
        });

        requestAnimationFrame(setup);
    }

    const headerGrid = document.querySelector('header .grid-lines');
    const footerGrid = document.querySelector('footer .grid-lines');

    buildGrid(headerGrid);
    buildGrid(footerGrid);


    /* ===== 1. ФОН: дорожки PCB + бегущие точки ===== */
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs>
        <style>
            .trace { fill: none; stroke: #7a8ba3; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.2; }
            .trace2 { fill: none; stroke: #7a8ba3; stroke-linecap: round; stroke-linejoin: round; stroke-width: 2.2; }
            .pad { fill: #7a8ba3; }
            .via { fill: none; stroke: #7a8ba3; stroke-width: 1.4; }
            .dot { fill: #FFC107; filter: drop-shadow(0 0 5px #FFC107) drop-shadow(0 0 10px rgba(255,193,7,0.9)); }
        </style>

        <g id="pcb-base">
            <path class="trace" d="M40,0V100L100,160V260L160,320"/>
            <path class="trace" d="M70,0V90L130,150V250L190,310"/>
            <path class="trace" d="M100,0V80L160,140V240L220,300"/>
            <path class="trace" d="M130,0V70L190,130V230L250,290"/>
            <path class="trace2" d="M170,0V50L230,110V200"/>
            <path class="trace" d="M0,40H80L140,100H220L280,160V240"/>
            <path class="trace" d="M0,70H70L130,130H210L270,190V250"/>
            <path class="trace" d="M0,100H60L120,160H200L260,220V260"/>
            <path class="trace" d="M0,130H50L110,190H190L250,250V270"/>
            <path class="trace2" d="M0,170H40L100,230H180L240,290V300"/>
            <path class="trace" d="M140,100V180L180,220"/>
            <path class="trace" d="M130,130V190L170,230"/>
            <path class="trace" d="M120,160V200L160,240"/>
            <path class="trace" d="M0,280H100L160,340H240"/>
            <path class="trace" d="M0,310H90L150,370H240"/>
            <path class="trace" d="M0,340H80L140,400H240"/>
            <path class="trace" d="M0,370H70L130,430H240"/>
            <path class="trace2" d="M0,410H60L120,470H220"/>

            <circle class="via" cx="160" cy="320" r="4"/><circle class="pad" cx="160" cy="320" r="1.5"/>
            <circle class="via" cx="190" cy="310" r="4"/><circle class="pad" cx="190" cy="310" r="1.5"/>
            <circle class="via" cx="220" cy="300" r="4"/><circle class="pad" cx="220" cy="300" r="1.5"/>
            <circle class="via" cx="250" cy="290" r="4"/><circle class="pad" cx="250" cy="290" r="1.5"/>
            <circle class="via" cx="230" cy="200" r="4"/><circle class="pad" cx="230" cy="200" r="1.5"/>
            <circle class="via" cx="280" cy="240" r="4"/><circle class="pad" cx="280" cy="240" r="1.5"/>
            <circle class="via" cx="270" cy="250" r="4"/><circle class="pad" cx="270" cy="250" r="1.5"/>
            <circle class="via" cx="260" cy="260" r="4"/><circle class="pad" cx="260" cy="260" r="1.5"/>
            <circle class="via" cx="250" cy="270" r="4"/><circle class="pad" cx="250" cy="270" r="1.5"/>
            <circle class="via" cx="240" cy="300" r="4"/><circle class="pad" cx="240" cy="300" r="1.5"/>
            <circle class="via" cx="180" cy="220" r="4"/><circle class="pad" cx="180" cy="220" r="1.5"/>
            <circle class="via" cx="170" cy="230" r="4"/><circle class="pad" cx="170" cy="230" r="1.5"/>
            <circle class="via" cx="160" cy="240" r="4"/><circle class="pad" cx="160" cy="240" r="1.5"/>
            <circle class="via" cx="240" cy="340" r="4"/><circle class="pad" cx="240" cy="340" r="1.5"/>
            <circle class="via" cx="240" cy="370" r="4"/><circle class="pad" cx="240" cy="370" r="1.5"/>
            <circle class="via" cx="240" cy="400" r="4"/><circle class="pad" cx="240" cy="400" r="1.5"/>
            <circle class="via" cx="240" cy="430" r="4"/><circle class="pad" cx="240" cy="430" r="1.5"/>
            <circle class="via" cx="220" cy="470" r="4"/><circle class="pad" cx="220" cy="470" r="1.5"/>

            <circle class="pad" cx="40" cy="0" r="2"/>
            <circle class="pad" cx="70" cy="0" r="2"/>
            <circle class="pad" cx="100" cy="0" r="2"/>
            <circle class="pad" cx="130" cy="0" r="2"/>
            <circle class="pad" cx="0" cy="40" r="2"/>
            <circle class="pad" cx="0" cy="70" r="2"/>
            <circle class="pad" cx="0" cy="100" r="2"/>
            <circle class="pad" cx="0" cy="130" r="2"/>
            <circle class="pad" cx="0" cy="280" r="2"/>
            <circle class="pad" cx="0" cy="310" r="2"/>
            <circle class="pad" cx="0" cy="340" r="2"/>
            <circle class="pad" cx="0" cy="370" r="2"/>

            <circle class="via" cx="330" cy="180" r="3"/><circle class="pad" cx="330" cy="180" r="1"/>
            <circle class="via" cx="350" cy="180" r="3"/><circle class="pad" cx="350" cy="180" r="1"/>
            <circle class="via" cx="370" cy="180" r="3"/><circle class="pad" cx="370" cy="180" r="1"/>
            <circle class="via" cx="330" cy="200" r="3"/><circle class="pad" cx="330" cy="200" r="1"/>
            <circle class="via" cx="350" cy="200" r="3"/><circle class="pad" cx="350" cy="200" r="1"/>
            <circle class="via" cx="370" cy="200" r="3"/><circle class="pad" cx="370" cy="200" r="1"/>
        </g>

        <path id="mp1" d="M40,0V100L100,160V260L160,320" fill="none"/>
        <path id="mp2" d="M0,40H80L140,100H220L280,160V240" fill="none"/>
        <path id="mp3" d="M0,280H100L160,340H240" fill="none"/>
        <path id="mp4" d="M170,0V50L230,110V200" fill="none"/>
        <path id="mp5" d="M0,170H40L100,230H180L240,290V300" fill="none"/>
        <path id="mp6" d="M100,0V80L160,140V240L220,300" fill="none"/>
        <path id="mp7" d="M130,0V70L190,130V230L250,290" fill="none"/>
        <path id="mp8" d="M0,340H80L140,400H240" fill="none"/>

        <g id="dots-group">
            <circle class="dot" r="2.5"><animateMotion dur="6s" repeatCount="indefinite"><mpath href="#mp1"/></animateMotion></circle>
            <circle class="dot" r="2"><animateMotion dur="8s" repeatCount="indefinite" begin="-2s"><mpath href="#mp2"/></animateMotion></circle>
            <circle class="dot" r="2.5"><animateMotion dur="7s" repeatCount="indefinite" begin="-3.5s"><mpath href="#mp3"/></animateMotion></circle>
            <circle class="dot" r="2"><animateMotion dur="5s" repeatCount="indefinite" begin="-1s"><mpath href="#mp4"/></animateMotion></circle>
            <circle class="dot" r="2.5"><animateMotion dur="9s" repeatCount="indefinite" begin="-4s"><mpath href="#mp5"/></animateMotion></circle>
            <circle class="dot" r="2"><animateMotion dur="7.5s" repeatCount="indefinite" begin="-5.5s"><mpath href="#mp6"/></animateMotion></circle>
            <circle class="dot" r="2.5"><animateMotion dur="6.5s" repeatCount="indefinite" begin="-1.5s"><mpath href="#mp7"/></animateMotion></circle>
            <circle class="dot" r="2"><animateMotion dur="8.5s" repeatCount="indefinite" begin="-3s"><mpath href="#mp8"/></animateMotion></circle>
        </g>
    </defs>

    <use href="#pcb-base"/>
    <use href="#pcb-base" transform="translate(1600,0) scale(-1,1)"/>
    <use href="#pcb-base" transform="translate(0,900) scale(1,-1)"/>
    <use href="#pcb-base" transform="translate(1600,900) scale(-1,-1)"/>

    <use href="#dots-group"/>
    <use href="#dots-group" transform="translate(1600,0) scale(-1,1)"/>
    <use href="#dots-group" transform="translate(0,900) scale(1,-1)"/>
    <use href="#dots-group" transform="translate(1600,900) scale(-1,-1)"/>
</svg>`;

    const bgDiv = document.createElement('div');
    bgDiv.className = 'pcb-bg';
    bgDiv.setAttribute('aria-hidden', 'true');
    bgDiv.innerHTML = svg;
    document.body.insertBefore(bgDiv, document.body.firstChild);


    /* ===== 2. СЕКЦИИ: появление при скролле ===== */
    const sections = document.querySelectorAll('.section');

    function revealInitialSections() {
        const vh = window.innerHeight;
        let visibleIndex = 0;
        sections.forEach(function (section) {
            const rect = section.getBoundingClientRect();
            if (rect.top < vh && rect.bottom > 0) {
                section.style.transitionDelay = (visibleIndex * 0.15) + 's';
                visibleIndex++;
                requestAnimationFrame(function () { section.classList.add('visible'); });
            }
        });
    }

    const sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.style.transitionDelay = '0s';
                entry.target.classList.add('visible');
                sectionObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });

    revealInitialSections();
    sections.forEach(function (section) {
        if (!section.classList.contains('visible')) sectionObserver.observe(section);
    });


    /* ===== 2.5. КОММЕНТАРИИ-ПАРАГРАФЫ ===== */
    const comments = document.querySelectorAll('.section:not(.centered) > p');
    const vh = window.innerHeight;
    let commentIndex = 0;
    comments.forEach(function (comment) {
        const rect = comment.getBoundingClientRect();
        if (rect.top < vh && rect.bottom > 0) {
            comment.style.transitionDelay = (commentIndex * 0.12) + 's';
            commentIndex++;
            requestAnimationFrame(function () { comment.classList.add('comment-visible'); });
        }
    });

    const commentObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.style.transitionDelay = '0s';
                entry.target.classList.add('comment-visible');
                commentObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });

    comments.forEach(function (comment) {
        if (!comment.classList.contains('comment-visible')) commentObserver.observe(comment);
    });


    /* ===== 3. НАВИГАЦИЯ ===== */
    const nav = document.querySelector('nav');
    if (nav) {
        const onScroll = function () {
            if (window.scrollY > 80) nav.classList.add('scrolled');
            else nav.classList.remove('scrolled');
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }
});


/* ============================================================
   ITFLYMODE — ДОРОЖКИ PCB В КИБЕР-ТЕМЕ
   Благородный багровый + циан/маджента точки (как глитч)
   ============================================================ */
(function () {
    function isCyber() {
        return document.documentElement.getAttribute('data-theme') === 'cyber';
    }

    function colorPcb() {
        const pcb = document.querySelector('.pcb-bg');
        if (!pcb) return;

        if (!isCyber()) {
            pcb.querySelectorAll('path, line, polyline, .trace, .trace2, .pad, .via, circle, rect').forEach(el => {
                el.style.removeProperty('stroke');
                el.style.removeProperty('fill');
                el.style.removeProperty('stroke-width');
                el.style.removeProperty('opacity');
                el.style.removeProperty('filter');
            });
            pcb.style.removeProperty('opacity');
            pcb.style.removeProperty('filter');
            pcb.style.removeProperty('background');
            pcb.style.removeProperty('z-index');
            const s = pcb.querySelector('svg');
            if (s) { s.style.removeProperty('opacity'); s.style.removeProperty('filter'); }
            return;
        }

        pcb.style.setProperty('opacity', '1', 'important');
        pcb.style.setProperty('filter', 'none', 'important');
        pcb.style.setProperty('background', 'transparent', 'important');
        pcb.style.setProperty('z-index', '0', 'important');

        const svgEl = pcb.querySelector('svg');
        if (svgEl) {
            svgEl.style.setProperty('opacity', '1', 'important');
            svgEl.style.setProperty('filter', 'none', 'important');
        }

        // Дорожки: приглушённый багровый, мягкое свечение
        pcb.querySelectorAll('.trace, .trace2, path, line, polyline').forEach(el => {
            el.style.setProperty('fill', 'none', 'important');
            el.style.setProperty('stroke', '#a61b1b', 'important');
            el.style.setProperty('stroke-width', '1.6', 'important');
            el.style.setProperty('opacity', '0.85', 'important');
            el.style.setProperty('filter', 'drop-shadow(0 0 3px rgba(166,27,27,.6))', 'important');
        });

        // Площадки/переходные отверстия: чуть ярче
        pcb.querySelectorAll('.pad, .via, rect').forEach(el => {
            el.style.setProperty('fill', '#c42b2b', 'important');
            el.style.setProperty('stroke', '#c42b2b', 'important');
            el.style.setProperty('opacity', '0.9', 'important');
            el.style.setProperty('filter', 'none', 'important');
        });

        // Точки: чередуем циан / маджента, как глитч
        const dotColors = ['#22e6ff', '#ff2d8a', '#22e6ff', '#ff2d8a'];
        pcb.querySelectorAll('circle.dot').forEach((el, i) => {
            const color = dotColors[i % dotColors.length];
            el.style.setProperty('fill', color, 'important');
            el.style.setProperty('stroke', color, 'important');
            el.style.setProperty('opacity', '1', 'important');
            el.style.setProperty('filter', 'drop-shadow(0 0 4px ' + color + ')', 'important');
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        colorPcb();
        setTimeout(colorPcb, 300);
    });

    window.addEventListener('load', colorPcb);

    new MutationObserver(colorPcb).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
})();