/* ============================================================
   ITFLYMODE — Логика фильтрации карточек
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
    
    function initFilter(buttonsSelector, cardsSelector) {
        const buttons = document.querySelectorAll(buttonsSelector);
        const cards = document.querySelectorAll(cardsSelector);
        
        if (!buttons.length || !cards.length) return;

        const isMobile = window.innerWidth <= 900;
        const baseQueueDelay = isMobile ? 500 : 200;

        const queue = [];
        let processing = false;

        function processQueue() {
            if (queue.length === 0) {
                processing = false;
                return;
            }
            processing = true;

            const card = queue.shift();
            card.classList.remove('queued');
            card.style.transform = '';
            void card.offsetWidth;
            card.classList.add('appear');

            let delay = baseQueueDelay;
            if (queue.length > 6) delay = 80;
            else if (queue.length > 3) delay = isMobile ? 150 : 100;
            else if (queue.length > 1) delay = isMobile ? 300 : 150;

            setTimeout(processQueue, delay);
        }

        function enqueueCard(card) {
            if (card.classList.contains('appear') || card.classList.contains('queued')) return;
            card.classList.add('queued');
            queue.push(card);
            if (!processing) processQueue();
        }

        function showVisibleCardsImmediately() {
            cards.forEach(function (card) {
                const rect = card.getBoundingClientRect();
                const vh = window.innerHeight;

                if (rect.top < vh && rect.bottom > -100) {
                    if (card.classList.contains('queued')) {
                        card.classList.remove('queued');
                        const idx = queue.indexOf(card);
                        if (idx > -1) queue.splice(idx, 1);
                        card.style.transform = '';
                        void card.offsetWidth;
                        card.classList.add('appear');
                    }
                }
            });
        }

        const cardObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    const card = entry.target;
                    card.classList.remove('queued');
                    enqueueCard(card);
                    cardObserver.unobserve(card);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -80px 0px'
        });

        let lastScrollY = window.scrollY;
        let scrollCheckTimer = null;

        window.addEventListener('scroll', function () {
            const currentY = window.scrollY;
            const delta = Math.abs(currentY - lastScrollY);
            lastScrollY = currentY;

            if (delta > 200) {
                showVisibleCardsImmediately();
            }

            clearTimeout(scrollCheckTimer);
            scrollCheckTimer = setTimeout(function () {
                if (queue.length > 0) {
                    showVisibleCardsImmediately();
                }
            }, 250);
        }, { passive: true });

        function applyFilter(category) {
            queue.length = 0;
            processing = false;

            cards.forEach(function (card) {
                card.classList.remove('appear');
                card.classList.remove('queued');
                card.style.animationDelay = '';
                card.style.transform = '';

                cardObserver.unobserve(card);

                if (category === 'all' || card.dataset.category === category) {
                    card.classList.remove('hidden');

                    const rect = card.getBoundingClientRect();
                    const vh = window.innerHeight;
                    const inViewport = rect.top < vh - 80 && rect.bottom > 0;

                    if (inViewport) {
                        enqueueCard(card);
                    } else {
                        card.classList.add('queued');
                        cardObserver.observe(card);
                    }
                } else {
                    card.classList.add('hidden');
                }
            });
        }

        applyFilter('all');

        buttons.forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                if (btn.tagName === 'A') e.preventDefault();
                
                const category = btn.dataset.category;

                buttons.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');

                applyFilter(category);
            });
        });
    }

    initFilter('#projectCategories a', '#projectsGrid .project-card');
    initFilter('#shopCategories button', '#productsGrid .product-card');
});