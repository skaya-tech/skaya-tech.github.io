/* ============================================
   portfolio/js/main.js
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ---- Theme Toggle ----
    const html = document.documentElement;
    const themeBtns = document.querySelectorAll('.theme-btn');

    function applyTheme(dark) {
        if (dark) {
            html.classList.remove('light-mode');
            themeBtns.forEach(b => b.textContent = '🌙');
            localStorage.setItem('theme', 'dark');
        } else {
            html.classList.add('light-mode');
            themeBtns.forEach(b => b.textContent = '☀️');
            localStorage.setItem('theme', 'light');
        }
    }

    if (localStorage.getItem('theme') === 'light') applyTheme(false);

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            applyTheme(html.classList.contains('light-mode'));
        });
    });

    // ---- Mobile Menu ----
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');

    function closeMobile() {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', () => {
        const isOpen = hamburger.classList.contains('open');
        if (isOpen) {
            closeMobile();
        } else {
            hamburger.classList.add('open');
            mobileMenu.classList.add('open');
            document.body.style.overflow = 'hidden';
        }
    });

    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', closeMobile);
    });

    // ---- Active Nav Link on Scroll ----
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function updateActiveNav() {
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop - 140;
            if (window.scrollY >= top) {
                current = section.getAttribute('id');
            }
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });

    // ---- Navbar Shadow on Scroll ----
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        navbar.style.boxShadow = window.scrollY > 30 ? 'var(--shadow-sm)' : 'none';
    }, { passive: true });

    // ---- Scroll Reveal ----
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // ---- Contact Form ----
      const form = document.getElementById('contactForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '⏳ Wird gesendet...';
            btn.disabled = true;

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: new FormData(form),
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    btn.innerHTML = '✅ Nachricht gesendet!';
                    btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
                    form.reset();
                } else {
                    btn.innerHTML = '❌ Fehler beim Senden';
                    btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
                }
            } catch (error) {
                btn.innerHTML = '❌ Netzwerkfehler';
                btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
            }

            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.style.background = '';
                btn.disabled = false;
            }, 3500);
        });
    }

    // ---- Skill Tabs (filter) ----
    const skillTabs = document.querySelectorAll('.skill-tab');
    const skillCards = document.querySelectorAll('.skill-card');

    skillTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const filter = tab.getAttribute('data-filter');

            skillTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            skillCards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.style.display = '';
                    setTimeout(() => card.classList.add('visible'), 50);
                } else {
                    card.classList.remove('visible');
                    setTimeout(() => card.style.display = 'none', 300);
                }
            });
        });
    });

    // ---- Typing Effect (Hero) ----
    const typingEl = document.querySelector('.hero-typing');
    if (typingEl) {
        const roles = [
    'IT-Security & IAM Specialist',
    'ISMS, ISO 27001 & GRC',
    'Microsoft 365 & Cloud Security',
    'SOC & Network Security'
        ];
        let roleIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        function typeLoop() {
            const current = roles[roleIndex];
            if (isDeleting) {
                charIndex--;
            } else {
                charIndex++;
            }

            typingEl.textContent = current.substring(0, charIndex);

            let delay = isDeleting ? 40 : 80;

            if (!isDeleting && charIndex === current.length) {
                delay = 2000;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                delay = 400;
            }

            setTimeout(typeLoop, delay);
        }

        typeLoop();
    }
});
