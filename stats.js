/* ============================================================
   ITFLYMODE — Статистика и SVG Графики (Трейдерский стиль)
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
    const statsSection = document.getElementById('statsSection');
    if (!statsSection) return;

    // ---------- 1. СЧЁТЧИКИ ----------
    const currentYear = new Date().getFullYear();
    const expYears = currentYear - 2018;

    const cacheKey = 'github_repos_count';
    const cacheTimeKey = 'github_repos_time';
    const cacheDuration = 3 * 60 * 60 * 1000; // 3 часа

    async function getGitHubReposCount() {
        const cachedData = localStorage.getItem(cacheKey);
        const cachedTime = localStorage.getItem(cacheTimeKey);
        const now = Date.now();
        if (cachedData && cachedTime && (now - cachedTime < cacheDuration)) {
            return parseInt(cachedData, 10);
        }
        try {
            const res = await fetch('https://api.github.com/users/ITFLYMODE');
            if (!res.ok) throw new Error('api');
            const data = await res.json();
            const count = data.public_repos;
            localStorage.setItem(cacheKey, count);
            localStorage.setItem(cacheTimeKey, now);
            return count;
        } catch (e) {
            return cachedData ? parseInt(cachedData, 10) : 0;
        }
    }

    function animateValue(obj, start, end, duration) {
        let t0 = null;
        const step = (ts) => {
            if (!t0) t0 = ts;
            const p = Math.min((ts - t0) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 4);
            obj.innerHTML = Math.floor(eased * (end - start) + start);
            if (p < 1) requestAnimationFrame(step);
            else obj.innerHTML = end;
        };
        requestAnimationFrame(step);
    }

    // ---------- 2. ГРАФИК 1 — СТОЛБЦЫ (Стек языков) ----------
    function buildLanguageChart() {
        const container = document.getElementById('barChartContainer');
        if (!container) return;

        const data = [
            { label: 'C', value: 92 },
            { label: 'C++', value: 88 },
            { label: 'Python', value: 78 },
            { label: 'Rust', value: 62 },
            { label: 'ASM', value: 55 },
            { label: 'JS', value: 70 }
        ];

        const W = 320, H = 260;
        const pad = { top: 24, right: 16, bottom: 36, left: 38 };
        const chartW = W - pad.left - pad.right;
        const chartH = H - pad.top - pad.bottom;
        const maxVal = 100;

        let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;

        svg += `<line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${H - pad.bottom}" class="chart-axis-main" />`;
        svg += `<line x1="${pad.left}" y1="${H - pad.bottom}" x2="${W - pad.right}" y2="${H - pad.bottom}" class="chart-axis-main" />`;

        const ySteps = 4;
        for (let i = 0; i <= ySteps; i++) {
            const v = (maxVal / ySteps) * i;
            const y = H - pad.bottom - (chartH / ySteps) * i;
            svg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" class="chart-axis-line" />`;
            svg += `<text x="${pad.left - 8}" y="${y + 3}" class="chart-label" text-anchor="end">${v}%</text>`;
        }

        const step = chartW / data.length;
        const barW = step * 0.58;
        data.forEach((item, i) => {
            const x = pad.left + i * step + (step - barW) / 2;
            const h = (item.value / maxVal) * chartH;
            const y = H - pad.bottom - h;
            svg += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" class="bar-rect" style="transition-delay:${i * 0.08}s" />`;
            svg += `<text x="${x + barW / 2}" y="${y - 6}" class="chart-value-label" text-anchor="middle">${item.value}</text>`;
            svg += `<text x="${x + barW / 2}" y="${H - pad.bottom + 16}" class="chart-label" text-anchor="middle">${item.label}</text>`;
        });

        svg += `</svg>`;
        container.innerHTML = svg;
    }

    // ---------- 3. ГРАФИК 2 — СТУПЕНЧАТАЯ ЛИНИЯ (Умная ось X) ----------
    async function getProjectsByYear() {
        const cKey = 'github_projects_by_year_v5';
        const tKey = 'github_projects_time_v5';
        const now = Date.now();
        const cData = localStorage.getItem(cKey);
        const cTime = localStorage.getItem(tKey);

        if (cData && cTime && (now - cTime < cacheDuration)) {
            try { return JSON.parse(cData); } catch (e) {}
        }

        try {
            let all = [];
            let page = 1;
            while (page <= 5) {
                const res = await fetch(`https://api.github.com/users/ITFLYMODE/repos?per_page=100&page=${page}&sort=created`);
                if (!res.ok) throw new Error('api');
                const data = await res.json();
                if (!Array.isArray(data) || data.length === 0) break;
                all = all.concat(data);
                if (data.length < 100) break;
                page++;
            }

            const byYear = {};
            all.forEach(r => {
                const y = new Date(r.created_at).getFullYear();
                byYear[y] = (byYear[y] || 0) + 1;
            });

            const yearsSet = new Set();
            
            // 1. Всегда добавляем 2018 (старт)
            yearsSet.add(2018);

            // 2. Ищем самый первый год, где есть проекты
            let firstProjectYear = 9999;
            for (const y in byYear) {
                const yearNum = Number(y);
                if (byYear[yearNum] > 0 && yearNum < firstProjectYear) {
                    firstProjectYear = yearNum;
                }
            }

            if (firstProjectYear !== 9999) {
                yearsSet.add(firstProjectYear);
                if (firstProjectYear - 1 >= 2018) {
                    yearsSet.add(firstProjectYear - 1);
                }
            } else {
                yearsSet.add(currentYear - 1);
            }

            // 3. Всегда добавляем последние 4 года
            for (let i = 0; i < 4; i++) {
                yearsSet.add(currentYear - i);
            }

            // 4. Добавляем любой другой год, в котором были проекты
            for (const y in byYear) {
                const yearNum = Number(y);
                if (byYear[yearNum] > 0) {
                    yearsSet.add(yearNum);
                }
            }

            const sortedYears = Array.from(yearsSet).sort((a, b) => a - b);
            const result = sortedYears.map(y => ({ year: y, value: byYear[y] || 0 }));

            localStorage.setItem(cKey, JSON.stringify(result));
            localStorage.setItem(tKey, now);
            return result;
        } catch (e) {
            return cData ? JSON.parse(cData) : [];
        }
    }

    async function buildProjectsChart() {
        const container = document.getElementById('lineChartContainer');
        if (!container) return;

        const data = await getProjectsByYear();
        if (!data.length) {
            container.innerHTML = '<p style="color:#888;text-align:center;padding:60px 0;font-size:12px;">Нет данных</p>';
            return;
        }

        const W = 320, H = 260;
        const pad = { top: 24, right: 30, bottom: 32, left: 38 };
        const chartW = W - pad.left - pad.right;
        const chartH = H - pad.top - pad.bottom;
        
        const maxDataValue = Math.max(...data.map(d => d.value), 1);
        let yStepValue = 1;
        if (maxDataValue > 5) yStepValue = Math.ceil(maxDataValue / 4);
        const yMax = Math.ceil(maxDataValue / yStepValue) * yStepValue;
        const yStepsCount = yMax / yStepValue;

        const points = data.map((d, i) => ({
            x: pad.left + (data.length === 1 ? chartW / 2 : (chartW / (data.length - 1)) * i),
            y: H - pad.bottom - (d.value / yMax) * chartH,
            value: d.value,
            year: d.year
        }));

        let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;

        svg += `<defs>
            <linearGradient id="lineAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FFC107" stop-opacity="0.45" />
                <stop offset="100%" stop-color="#FFC107" stop-opacity="0" />
            </linearGradient>
        </defs>`;

        svg += `<line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${H - pad.bottom}" class="chart-axis-main" />`;
        svg += `<line x1="${pad.left}" y1="${H - pad.bottom}" x2="${W - pad.right}" y2="${H - pad.bottom}" class="chart-axis-main" />`;

        for (let i = 0; i <= yStepsCount; i++) {
            const v = i * yStepValue;
            const y = H - pad.bottom - (chartH / yStepsCount) * i;
            svg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" class="chart-axis-line" />`;
            svg += `<text x="${pad.left - 8}" y="${y + 3}" class="chart-label" text-anchor="end">${v}</text>`;
        }

        data.forEach((d, i) => {
            svg += `<text x="${points[i].x}" y="${H - pad.bottom + 16}" class="chart-label" text-anchor="middle">${d.year}</text>`;
        });

        let lineD = `M ${points[0].x},${H - pad.bottom}`; 
        
        for (let i = 0; i < points.length; i++) {
            const p = points[i];
            lineD += ` H ${p.x}`;
            lineD += ` V ${p.y}`;
        }
        
        const areaD = lineD + ` V ${H - pad.bottom} H ${points[0].x} Z`;

        svg += `<path d="${areaD}" class="line-area" fill="url(#lineAreaGradient)" />`;
        svg += `<path d="${lineD}" class="line-path" fill="none" />`;

        points.forEach(p => {
            svg += `<circle cx="${p.x}" cy="${p.y}" r="3.5" class="line-dot" />`;
        });

        if (points.length > 0) {
            const lastP = points[points.length - 1];
            svg += `<circle cx="${lastP.x}" cy="${lastP.y}" r="6" fill="#FFC107" opacity="0.4" class="pulse-dot" />`;
            svg += `<circle cx="${lastP.x}" cy="${lastP.y}" r="3.5" class="line-dot" />`;
        }

        svg += `</svg>`;
        container.innerHTML = svg;

        const pathEl = container.querySelector('.line-path');
        if (pathEl) {
            const len = pathEl.getTotalLength();
            pathEl.style.strokeDasharray = len;
            pathEl.style.strokeDashoffset = len;
        }
    }

    // ---------- 4. ЗАПУСК АНИМАЦИЙ ----------
    function observeOnce(el, callback, threshold = 0.25) {
        if (!el) return;
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    callback(entry.target);
                    io.unobserve(entry.target);
                }
            });
        }, { threshold });
        io.observe(el);
    }

    observeOnce(statsSection, () => {
        const expEl = document.getElementById('expYears');
        if (expEl) animateValue(expEl, 0, expYears, 1400);

        getGitHubReposCount().then(n => {
            const repoEl = document.getElementById('githubRepos');
            if (repoEl) animateValue(repoEl, 0, n, 1400);
        });
    }, 0.1);

    (async function init() {
        buildLanguageChart();
        await buildProjectsChart();

        const barBox = document.getElementById('barChartContainer')?.closest('.chart-box');
        const lineBox = document.getElementById('lineChartContainer')?.closest('.chart-box');

        observeOnce(barBox, (el) => {
            el.classList.add('chart-visible');
        }, 0.3);

        observeOnce(lineBox, (el) => {
            el.classList.add('chart-visible');
            const pathEl = el.querySelector('.line-path');
            if (pathEl) {
                requestAnimationFrame(() => {
                    pathEl.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(0.65, 0, 0.35, 1)';
                    pathEl.style.strokeDashoffset = 0;
                });
            }
        }, 0.3);
    })();
});