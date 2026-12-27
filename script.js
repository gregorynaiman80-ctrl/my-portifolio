document.addEventListener('DOMContentLoaded', () => {

    /* -----------------------------------------------
       1. Theme Toggle (localStorage persistence)
    ------------------------------------------------ */
    const toggle = document.getElementById('themeToggleBtn');
    const root = document.documentElement;
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    root.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));

    toggle.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
    });

    /* -----------------------------------------------
       2. Mobile Menu
    ------------------------------------------------ */
    const burger = document.getElementById('menuToggleBtn');
    const nav = document.getElementById('navMenu');
    const links = document.querySelectorAll('.nav-link');

    const closeMenu = () => {
        burger.classList.remove('active');
        nav.classList.remove('active');
        document.body.style.overflow = '';
    };

    burger.addEventListener('click', () => {
        const open = nav.classList.toggle('active');
        burger.classList.toggle('active');
        document.body.style.overflow = open ? 'hidden' : '';
    });

    links.forEach(l => l.addEventListener('click', () => {
        closeMenu();
        links.forEach(i => i.classList.remove('active'));
        l.classList.add('active');
    }));

    /* -----------------------------------------------
       3. Scroll Reveal (Intersection Observer)
    ------------------------------------------------ */
    const observer = new IntersectionObserver(
        entries => entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('revealed');
                observer.unobserve(e.target);
            }
        }),
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal-item').forEach(el => observer.observe(el));

    /* -----------------------------------------------
       4. Portfolio Filter
    ------------------------------------------------ */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.work-card');

    if (filterBtns.length > 0 && cards.length > 0) {
        filterBtns.forEach(btn => btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const val = btn.dataset.filter;

            cards.forEach(card => {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.97)';
                setTimeout(() => {
                    const show = val === 'all' || card.dataset.category === val;
                    card.classList.toggle('hide', !show);
                    if (show) {
                        requestAnimationFrame(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        });
                    }
                }, 250);
            });
        }));
    }

    /* -----------------------------------------------
       5. Project Lightbox
    ------------------------------------------------ */
    const lb = document.getElementById('projectLightbox');
    if (lb) {
        const lbTitle = document.getElementById('lightboxTitle');
        const lbClient = document.getElementById('lightboxClient');
        const lbDesc = document.getElementById('lightboxDesc');
        const lbTech = document.getElementById('lightboxTech');
        const lbVisual = document.getElementById('lightboxVisual');
        const lbClose = document.getElementById('lightboxCloseBtn');
        const lbAction = document.getElementById('lightboxActionBtn');

        cards.forEach(card => card.addEventListener('click', () => {
            lbTitle.textContent = card.dataset.title;
            lbClient.textContent = card.dataset.client;
            lbDesc.textContent = card.dataset.desc;
            lbTech.textContent = card.dataset.tech;
            lbAction.textContent = card.dataset.demo ? 'Try the Demo' : 'Inquire';
            lbAction.href = card.dataset.demo || 'contact.html';

            const bgEl = card.querySelector('.work-bg');
            const cs = getComputedStyle(bgEl);
            lbVisual.style.backgroundImage = cs.backgroundImage;
            lbVisual.style.background = cs.background;
            lbVisual.style.backgroundSize = 'cover';
            lbVisual.style.backgroundPosition = 'center';

            lb.classList.add('active');
            document.body.style.overflow = 'hidden';
        }));

        const closeLb = () => { lb.classList.remove('active'); document.body.style.overflow = ''; };
        lbClose.addEventListener('click', closeLb);
        lbAction.addEventListener('click', closeLb);
        lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    }

    /* -----------------------------------------------
       6. Testimonials Slider
    ------------------------------------------------ */
    const slider = document.getElementById('testimonialsSlider');
    if (slider) {
        const slides = document.querySelectorAll('.slide');
        const dotsBox = document.getElementById('sliderDots');
        let cur = 0;
        let timer;

        slides.forEach((_, i) => {
            const d = document.createElement('button');
            d.classList.add('dot');
            if (i === 0) d.classList.add('active');
            d.setAttribute('aria-label', `Slide ${i + 1}`);
            d.addEventListener('click', () => { go(i); resetTimer(); });
            dotsBox.appendChild(d);
        });

        const dots = document.querySelectorAll('.dot');

        const go = i => {
            cur = i;
            slider.style.transform = `translateX(-${cur * 100}%)`;
            dots.forEach(d => d.classList.remove('active'));
            dots[cur].classList.add('active');
        };

        const next = () => go((cur + 1) % slides.length);
        const startTimer = () => { timer = setInterval(next, 6000); };
        const resetTimer = () => { clearInterval(timer); startTimer(); };
        startTimer();
    }

    /* -----------------------------------------------
       7. Interactive Map
    ------------------------------------------------ */
    const nodes = document.querySelectorAll('.node');
    if (nodes.length > 0) {
        const regTitle = document.getElementById('regionTitle');
        const regDesc = document.getElementById('regionDesc');
        const regCard = document.getElementById('regionInfoCard');

        nodes.forEach(n => n.addEventListener('click', () => {
            nodes.forEach(x => x.classList.remove('active'));
            n.classList.add('active');
            regCard.style.opacity = '0';
            setTimeout(() => {
                regTitle.textContent = n.dataset.title;
                regDesc.textContent = n.dataset.desc;
                regCard.style.opacity = '1';
            }, 250);
        }));
    }

    /* -----------------------------------------------
       8. Contact Form Validation & Modal
    ------------------------------------------------ */
    const form = document.getElementById('contactForm');
    if (form) {
        const nameIn = document.getElementById('clientName');
        const emailIn = document.getElementById('clientEmail');
        const msgIn = document.getElementById('clientMessage');
        const modal = document.getElementById('submissionModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalMsg = document.getElementById('modalMessage');
        const modalClose = document.getElementById('modalCloseBtn');
        const emailRe = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        const setErr = el => el.parentElement.classList.add('invalid');
        const clrErr = el => el.parentElement.classList.remove('invalid');

        nameIn.addEventListener('input', () => { if (nameIn.value.trim()) clrErr(nameIn); });
        emailIn.addEventListener('input', () => { if (emailRe.test(emailIn.value.trim())) clrErr(emailIn); });
        msgIn.addEventListener('input', () => { if (msgIn.value.trim()) clrErr(msgIn); });

        form.addEventListener('submit', e => {
            e.preventDefault();
            let ok = true;

            if (!nameIn.value.trim()) { setErr(nameIn); ok = false; } else clrErr(nameIn);
            if (!emailRe.test(emailIn.value.trim())) { setErr(emailIn); ok = false; } else clrErr(emailIn);
            if (!msgIn.value.trim()) { setErr(msgIn); ok = false; } else clrErr(msgIn);

            if (ok) {
                // Opens WhatsApp with the visitor's message ready to send
                const text = `Hello Gregory, my name is ${nameIn.value.trim()} (${emailIn.value.trim()}).\n\n${msgIn.value.trim()}`;
                const url = `https://wa.me/255634183729?text=${encodeURIComponent(text)}`;
                if (!window.open(url, '_blank')) { window.location.href = url; return; }
                modalTitle.textContent = 'Opening WhatsApp';
                modalMsg.textContent = "Your message is ready in WhatsApp. Press send there and I'll reply.";
                modal.classList.add('active');
                form.reset();
            }
        });

        modalClose.addEventListener('click', () => modal.classList.remove('active'));
        modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('active'); });
    }

    /* -----------------------------------------------
       9. Premium Scrolling Effects
    ------------------------------------------------ */
    const progressBar = document.getElementById('scrollProgress');
    const heroBg = document.querySelector('.hero-bg');

    window.addEventListener('scroll', () => {
        // Scroll Progress Bar
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        if (progressBar) progressBar.style.width = scrolled + '%';

        // Hero Parallax
        if (heroBg && winScroll < window.innerHeight) {
            heroBg.style.transform = `translateY(${winScroll * 0.35}px)`;
        }
    }, { passive: true });

    /* -----------------------------------------------
       10. Custom Cursor (Desktop Only)
    ------------------------------------------------ */
    const cursorDot = document.getElementById('cursorDot');
    const cursorOutline = document.getElementById('cursorOutline');

    if (cursorDot && cursorOutline && window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;
            
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;
            
            // The outline follows with a slight delay due to CSS transition
            cursorOutline.style.transform = `translate(calc(-50% + ${posX}px), calc(-50% + ${posY}px))`;
            // Resetting absolute left/top since we use transform for smoother animation
            cursorOutline.style.left = '0';
            cursorOutline.style.top = '0';
        });

        const hoverables = document.querySelectorAll('a, button, .node, .work-card, .filter-btn');
        hoverables.forEach(el => {
            el.addEventListener('mouseenter', () => cursorOutline.classList.add('hovering'));
            el.addEventListener('mouseleave', () => cursorOutline.classList.remove('hovering'));
        });
    }
});
