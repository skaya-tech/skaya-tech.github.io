/* ============================================
   portfolio/js/main.js
   Clean, barrierefrei, performant & Formspree-ready
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- Safe localStorage Wrapper ----
    function safeStorageGet(key) {
        try {
            return window.localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    function safeStorageSet(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch {
            // Private browsing oder Storage-Restriktionen ignorieren
        }
    }

    // ---- Theme Toggle ----
    const html = document.documentElement;
    const themeBtn = document.getElementById('themeBtn');

    function applyTheme(isDark) {
        html.classList.toggle('light-mode', !isDark);
        if (themeBtn) {
            themeBtn.textContent = isDark ? '🌙' : '☀️';
            themeBtn.setAttribute('aria-pressed', String(!isDark));
            themeBtn.setAttribute('aria-label', isDark ? 'Zu hellem Design wechseln' : 'Zu dunklem Design wechseln');
        }
        safeStorageSet('theme', isDark ? 'dark' : 'light');
    }

    const savedTheme = safeStorageGet('theme');
    if (savedTheme === 'light') {
        applyTheme(false);
    } else if (savedTheme === 'dark') {
        applyTheme(true);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        applyTheme(false);
    } else {
        applyTheme(true);
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            applyTheme(html.classList.contains('light-mode'));
        });
    }

    // ---- Mobile Menu (mit a11y & Escape-Support) ----
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');

    function setMobileMenu(open) {
        if (!hamburger || !mobileMenu) return;
        hamburger.classList.toggle('open', open);
        mobileMenu.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', String(open));
        hamburger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
        mobileMenu.setAttribute('aria-hidden', String(!open));
        document.body.style.overflow = open ? 'hidden' : '';
    }

    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', () => {
            const isOpen = hamburger.classList.contains('open');
            setMobileMenu(!isOpen);
        });

        mobileMenu.querySelectorAll('.mobile-link').forEach((link) => {
            link.addEventListener('click', () => setMobileMenu(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && mobileMenu.classList.contains('open')) {
                setMobileMenu(false);
                hamburger.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 960 && mobileMenu.classList.contains('open')) {
                setMobileMenu(false);
            }
        });
    }

    // ---- Scroll Handler (Active Nav + Navbar Shadow via rAF) ----
    const navbar = document.getElementById('navbar');
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    let scrollTicking = false;

    function onScrollUpdate() {
        const scrollY = window.scrollY;

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 24);
        }

        let currentId = '';
        for (const section of sections) {
            if (scrollY >= section.offsetTop - 150) {
                currentId = section.id;
            }
        }

        navLinks.forEach((link) => {
            const isActive = currentId !== '' && link.getAttribute('href') === `#${currentId}`;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });

        scrollTicking = false;
    }

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(onScrollUpdate);
            scrollTicking = true;
        }
    }, { passive: true });
    onScrollUpdate();

    // ---- Scroll Reveal ----
    const revealEls = document.querySelectorAll('.reveal');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('visible'));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -36px 0px'
        });

        revealEls.forEach((el) => revealObserver.observe(el));
    }

    // ---- Skill Tabs (ohne Timer-Race-Conditions) ----
    const skillTabs = document.querySelectorAll('.skill-tab');
    const skillCards = document.querySelectorAll('.skill-card');

    skillTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const filter = tab.getAttribute('data-filter');

            skillTabs.forEach((t) => {
                const selected = t === tab;
                t.classList.toggle('active', selected);
                t.setAttribute('aria-selected', String(selected));
            });

            skillCards.forEach((card) => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('is-hidden', !match);
                if (match) {
                    card.classList.add('visible');
                }
            });
        });
    });

    // ---- Typing Effect (Hero, pausiert im Hintergrund & bei reduced-motion) ----
    const typingEl = document.querySelector('.hero-typing');
    if (typingEl && !prefersReducedMotion) {
        const roles = [
            'IT-Security & IAM Specialist',
            'Microsoft 365 & Cloud Security',
            'SOC Analyst & Network Security',
            'ISMS, ISO 27001 & NIS-2 (GRC)'
        ];

        let roleIndex = 0;
        let charIndex = roles[0].length;
        let isDeleting = true;
        let timerId = null;

        function scheduleNext(delay) {
            clearTimeout(timerId);
            if (!document.hidden) {
                timerId = setTimeout(typeLoop, delay);
            }
        }

        function typeLoop() {
            const current = roles[roleIndex];
            charIndex = isDeleting ? charIndex - 1 : charIndex + 1;
            typingEl.textContent = current.slice(0, charIndex);

            let delay = isDeleting ? 40 : 75;

            if (!isDeleting && charIndex === current.length) {
                delay = 2200;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                delay = 350;
            }

            scheduleNext(delay);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearTimeout(timerId);
            } else {
                scheduleNext(800);
            }
        });

        scheduleNext(2200);
    }

    // ---- Contact Form (Formspree AJAX – E-Mail bleibt verborgen) ----
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formStatus = document.getElementById('formStatus');

    function setFormStatus(message, type) {
        if (!formStatus) return;
        formStatus.textContent = message;
        formStatus.className = 'form-status';
        if (type === 'success') formStatus.classList.add('is-success');
        if (type === 'error') formStatus.classList.add('is-error');
    }

    if (form && submitBtn) {
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            setFormStatus('', '');

            // Honeypot-Prüfung (stiller Abbruch bei Spam-Bots)
            const honey = form.querySelector('.hp-field');
            if (honey && honey.value.trim() !== '') {
                form.reset();
                return;
            }

            if (!form.checkValidity()) {
                form.reportValidity();
                setFormStatus('Bitte füllen Sie alle Pflichtfelder korrekt aus.', 'error');
                return;
            }

            if (form.action.includes('DEIN_FORMSPREE_ID')) {
                setFormStatus('Formular ist noch nicht aktiviert: Bitte Formspree-ID in index.html eintragen.', 'error');
                return;
            }

            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span aria-hidden="true">⏳</span> Wird gesendet...';

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: new FormData(form),
                    headers: { Accept: 'application/json' }
                });

                const result = await response.json().catch(() => null);
                const ok = response.ok && (!result || result.ok === true);

                if (ok) {
                    setFormStatus('✅ Vielen Dank! Ihre Nachricht wurde erfolgreich übermittelt.', 'success');
                    form.reset();
                } else {
                    const errorDetail = result && Array.isArray(result.errors)
                        ? result.errors.map((err) => err.message).filter(Boolean).join(' ')
                        : '';
                    setFormStatus(
                        errorDetail
                            ? `❌ Fehler beim Senden: ${errorDetail}`
                            : '❌ Die Nachricht konnte leider nicht gesendet werden. Bitte nutzen Sie alternativ LinkedIn oder Xing.',
                        'error'
                    );
                }
            } catch {
                setFormStatus('❌ Netzwerkfehler beim Senden. Bitte versuchen Sie es später erneut oder schreiben Sie via LinkedIn.', 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }
        });
    }
});
