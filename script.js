/* NetInfraPro - IT Infrastructure & Network Consulting
   Client-side scripts for canvas animation, typewriter, accordion, form redirect, and navigation */

document.addEventListener('DOMContentLoaded', () => {
    initTopologyCanvas();
    initTerminalTyping();
    initTelemetryWidget();
    initFaqAccordion();
    initWhatsAppConsultation();
    initNavbarInteractions();
    initScrollAndMicroInteractions();
});

/* Interactive network topology mesh background on hero canvas */
function initTopologyCanvas() {
    const canvas = document.getElementById('topology-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;

    let width = (canvas.width = hero.offsetWidth);
    let height = (canvas.height = hero.offsetHeight);

    const mouse = {
        x: null,
        y: null,
        radius: 140
    };

    hero.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    hero.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    hero.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.touches[0].clientX - rect.left;
            mouse.y = e.touches[0].clientY - rect.top;
        }
    }, { passive: true });

    hero.addEventListener('touchend', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('resize', () => {
        width = canvas.width = hero.offsetWidth;
        height = canvas.height = hero.offsetHeight;
        createNodes();
    });

    class TopologyNode {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.vx = (Math.random() - 0.5) * 0.75;
            this.vy = (Math.random() - 0.5) * 0.75;
            this.radius = Math.random() * 2 + 1.6;
            this.color = Math.random() > 0.22 ? '#00f3ff' : '#10b981';
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            if (mouse.x !== null && mouse.y !== null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.hypot(dx, dy);

                if (dist < mouse.radius) {
                    const angle = Math.atan2(dy, dx);
                    const force = (mouse.radius - dist) / mouse.radius;
                    this.x -= Math.cos(angle) * force * 1.6;
                    this.y -= Math.sin(angle) * force * 1.6;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    let nodes = [];
    let packets = [];
    const maxLinkDistance = 135;
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    class DataPacket {
        constructor() {
            this.reset();
        }

        reset() {
            this.active = false;
            if (nodes.length < 2) return;

            const startIndex = Math.floor(Math.random() * nodes.length);
            const candidates = [];
            for (let j = 0; j < nodes.length; j++) {
                if (startIndex === j) continue;
                const d = Math.hypot(nodes[startIndex].x - nodes[j].x, nodes[startIndex].y - nodes[j].y);
                if (d < maxLinkDistance) {
                    candidates.push(nodes[j]);
                }
            }

            if (candidates.length > 0) {
                this.from = nodes[startIndex];
                this.to = candidates[Math.floor(Math.random() * candidates.length)];
                this.t = 0;
                this.speed = Math.random() * 0.02 + 0.012;
                this.color = Math.random() > 0.35 ? '#00f3ff' : '#10b981';
                this.size = Math.random() * 1.5 + 2;
                this.active = true;
            }
        }

        update() {
            if (!this.active) {
                if (Math.random() < 0.08) this.reset();
                return;
            }

            const currentDist = Math.hypot(this.from.x - this.to.x, this.from.y - this.to.y);
            if (currentDist > maxLinkDistance * 1.15) {
                this.active = false;
                return;
            }

            this.t += this.speed;
            if (this.t >= 1) {
                this.reset();
            }
        }

        draw() {
            if (!this.active) return;
            const x = this.from.x + (this.to.x - this.from.x) * this.t;
            const y = this.from.y + (this.to.y - this.from.y) * this.t;

            const tailT = Math.max(0, this.t - 0.14);
            const tailX = this.from.x + (this.to.x - this.from.x) * tailT;
            const tailY = this.from.y + (this.to.y - this.from.y) * tailT;

            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(x, y);
            ctx.strokeStyle = this.color;
            ctx.lineWidth = this.size * 0.8;
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(x, y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    function createNodes() {
        nodes = [];
        const count = Math.min(Math.max(Math.floor((width * height) / 13500), 35), 85);
        for (let i = 0; i < count; i++) {
            nodes.push(new TopologyNode(Math.random() * width, Math.random() * height));
        }

        const maxPackets = Math.min(Math.max(Math.floor(nodes.length / 4), 10), 16);
        packets = Array.from({ length: maxPackets }, () => new DataPacket());
    }

    function renderMesh() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < nodes.length; i++) {
            if (!isReducedMotion) nodes[i].update();
            nodes[i].draw();
        }

        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.hypot(dx, dy);

                if (dist < maxLinkDistance) {
                    const alpha = (1 - dist / maxLinkDistance) * 0.38;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.strokeStyle = `rgba(0, 243, 255, ${alpha})`;
                    ctx.lineWidth = 0.85;
                    ctx.stroke();
                }
            }

            if (mouse.x !== null && mouse.y !== null) {
                const dx = mouse.x - nodes[i].x;
                const dy = mouse.y - nodes[i].y;
                const dist = Math.hypot(dx, dy);

                if (dist < mouse.radius) {
                    const alpha = (1 - dist / mouse.radius) * 0.55;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(0, 243, 255, ${alpha})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        if (!isReducedMotion) {
            for (let k = 0; k < packets.length; k++) {
                packets[k].update();
                packets[k].draw();
            }
            requestAnimationFrame(renderMesh);
        }
    }

    createNodes();
    renderMesh();
}

/* Terminal typing effect for hero title & interactive quick CLI commands */
function initTerminalTyping() {
    const textTarget = document.getElementById('terminal-typing');
    if (!textTarget) return;

    const fullMessage = "> ping 192.168.1.1... Connection Established. Welcome to NetInfraPro Consulting.";
    let charIndex = 0;
    let isDeleting = false;
    let typingTimer = null;
    let isOverridden = false;
    let overrideResumeTimer = null;

    function typeLoop() {
        if (isOverridden) return;

        if (!isDeleting) {
            textTarget.textContent = fullMessage.substring(0, charIndex + 1);
            charIndex++;

            if (charIndex === fullMessage.length) {
                typingTimer = setTimeout(() => {
                    isDeleting = true;
                    typeLoop();
                }, 5000);
                return;
            }
            typingTimer = setTimeout(typeLoop, 50);
        } else {
            textTarget.textContent = fullMessage.substring(0, charIndex - 1);
            charIndex--;

            if (charIndex === 0) {
                isDeleting = false;
                typingTimer = setTimeout(typeLoop, 800);
                return;
            }
            typingTimer = setTimeout(typeLoop, 25);
        }
    }

    typeLoop();

    // Quick Command Buttons
    const quickCmdBtns = document.querySelectorAll('.quick-cmd-btn');
    quickCmdBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const cmd = btn.getAttribute('data-cmd');
            if (!cmd) return;

            isOverridden = true;
            clearTimeout(typingTimer);
            clearTimeout(overrideResumeTimer);

            if (cmd === 'ping') {
                textTarget.textContent = "> ping 1.1.1.1: 64 bytes icmp_seq=1 ttl=64 time=1.24 ms [ONLINE/STABLE]";
            } else if (cmd === 'stack') {
                textTarget.textContent = "> core.vendors: MikroTik RouterOS | Cisco IOS | Aruba | Ruijie | ZTE [READY]";
            } else if (cmd === 'services') {
                textTarget.textContent = "> routing to #services... Loading enterprise catalog.";
                const target = document.getElementById('services');
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            } else if (cmd === 'contact') {
                textTarget.textContent = "> routing to #contact... Opening consultation channel.";
                const target = document.getElementById('contact');
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }

            overrideResumeTimer = setTimeout(() => {
                isOverridden = false;
                charIndex = 0;
                isDeleting = false;
                typeLoop();
            }, 4000);
        });
    });
}

/* Live Network Telemetry widget: real-time TX/RX mini graph and metrics simulation */
function initTelemetryWidget() {
    const canvas = document.getElementById('telemetry-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const valTx = document.getElementById('val-tx');
    const valRx = document.getElementById('val-rx');
    const valLatency = document.getElementById('telemetry-latency');

    let width = (canvas.width = canvas.parentElement.clientWidth || 360);
    let height = (canvas.height = 110);

    window.addEventListener('resize', () => {
        if (!canvas.parentElement) return;
        width = canvas.width = canvas.parentElement.clientWidth || 360;
        height = canvas.height = 110;
        drawChart();
    });

    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const maxPoints = 22;
    const txHistory = [];
    const rxHistory = [];

    // Pre-populate data history
    let currentTx = 340;
    let currentRx = 215;

    for (let i = 0; i < maxPoints; i++) {
        currentTx = Math.min(480, Math.max(120, currentTx + (Math.random() - 0.49) * 35));
        currentRx = Math.min(390, Math.max(100, currentRx + (Math.random() - 0.49) * 28));
        txHistory.push(currentTx);
        rxHistory.push(currentRx);
    }

    function drawChart() {
        ctx.clearRect(0, 0, width, height);

        // Draw horizontal grid lines
        ctx.strokeStyle = 'rgba(0, 243, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);

        for (let yRatio of [0.25, 0.5, 0.75]) {
            const y = height * yRatio;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        ctx.setLineDash([]);

        // Helper to draw a line + area fill
        function drawSeries(data, strokeColor, fillColor, shadowColor) {
            if (data.length < 2) return;
            const stepX = width / (maxPoints - 1);
            const maxVal = 520;
            const minVal = 80;

            const getY = (val) => {
                const norm = (val - minVal) / (maxVal - minVal);
                return height - Math.max(8, Math.min(height - 8, norm * (height - 16) + 8));
            };

            // Area fill
            ctx.beginPath();
            ctx.moveTo(0, getY(data[0]));
            for (let i = 1; i < data.length; i++) {
                const prevX = (i - 1) * stepX;
                const prevY = getY(data[i - 1]);
                const curX = i * stepX;
                const curY = getY(data[i]);
                const midX = (prevX + curX) / 2;
                ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + curY) / 2);
            }
            const lastIndex = data.length - 1;
            const lastX = lastIndex * stepX;
            const lastY = getY(data[lastIndex]);
            ctx.lineTo(lastX, lastY);
            ctx.lineTo(lastX, height);
            ctx.lineTo(0, height);
            ctx.closePath();
            ctx.fillStyle = fillColor;
            ctx.fill();

            // Stroke line
            ctx.beginPath();
            ctx.moveTo(0, getY(data[0]));
            for (let i = 1; i < data.length; i++) {
                const prevX = (i - 1) * stepX;
                const prevY = getY(data[i - 1]);
                const curX = i * stepX;
                const curY = getY(data[i]);
                const midX = (prevX + curX) / 2;
                ctx.quadraticCurveTo(prevX, prevY, midX, (prevY + curY) / 2);
            }
            ctx.lineTo(lastX, lastY);
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 1.8;
            ctx.shadowColor = shadowColor;
            ctx.shadowBlur = isReducedMotion ? 0 : 6;
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Live dot on latest point
            ctx.beginPath();
            ctx.arc(lastX, lastY, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
        }

        // Draw RX (Emerald) then TX (Cyan)
        const rxGrad = ctx.createLinearGradient(0, 0, 0, height);
        rxGrad.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
        rxGrad.addColorStop(1, 'rgba(16, 185, 129, 0.01)');
        drawSeries(rxHistory, '#10b981', rxGrad, '#10b981');

        const txGrad = ctx.createLinearGradient(0, 0, 0, height);
        txGrad.addColorStop(0, 'rgba(0, 243, 255, 0.25)');
        txGrad.addColorStop(1, 'rgba(0, 243, 255, 0.02)');
        drawSeries(txHistory, '#00f3ff', txGrad, '#00f3ff');
    }

    function tick() {
        currentTx = Math.min(480, Math.max(120, currentTx + (Math.random() - 0.49) * 42));
        currentRx = Math.min(400, Math.max(100, currentRx + (Math.random() - 0.49) * 36));

        txHistory.shift();
        txHistory.push(currentTx);

        rxHistory.shift();
        rxHistory.push(currentRx);

        const latency = (1.1 + Math.random() * 1.15).toFixed(1);

        if (valTx) valTx.textContent = `TX: ${Math.round(currentTx)}`;
        if (valRx) valRx.textContent = `RX: ${Math.round(currentRx)}`;
        if (valLatency) valLatency.textContent = `${latency} ms`;

        drawChart();
    }

    drawChart();
    const intervalMs = isReducedMotion ? 3000 : 600;
    setInterval(tick, intervalMs);
}

/* Accessible single-open FAQ accordion */
function initFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach((item) => {
        const questionBtn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        if (!questionBtn || !answer) return;

        questionBtn.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            faqItems.forEach((otherItem) => {
                otherItem.classList.remove('active');
                const otherBtn = otherItem.querySelector('.faq-question');
                const otherAnswer = otherItem.querySelector('.faq-answer');
                if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                if (otherAnswer) otherAnswer.style.maxHeight = null;
            });

            if (!isActive) {
                item.classList.add('active');
                questionBtn.setAttribute('aria-expanded', 'true');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });
}

/* Form validation and direct WhatsApp dispatch */
function initWhatsAppConsultation() {
    const form = document.getElementById('consultation-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('client-name');
        const companyInput = document.getElementById('client-company');
        const serviceSelect = document.getElementById('client-service');
        const messageTextarea = document.getElementById('client-message');
        const submitBtn = document.getElementById('btn-submit');

        const name = nameInput ? nameInput.value.trim() : '';
        const company = companyInput ? companyInput.value.trim() : '';
        const service = serviceSelect ? serviceSelect.value : '';
        const message = messageTextarea ? messageTextarea.value.trim() : '';

        if (!name || !service || !message) {
            alert('Silakan lengkapi nama, pilihan layanan, dan pesan sebelum mengirim formulir.');
            return;
        }

        const companyDisplay = company || '-';
        const waNumber = '6285180653460';
        const waText = `Halo NetInfraPro Consulting, saya ingin konsultasi IT:

*Nama:* ${name}
*Perusahaan / Instansi:* ${companyDisplay}
*Layanan:* ${service}
*Pesan:*
${message}

Mohon informasi jadwal dan ketersediaan tim konsultan. Terima kasih!`;

        const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');

        if (submitBtn) {
            const originalHtml = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span class="btn-text">Membuka WhatsApp...</span> &rarr;';
            setTimeout(() => {
                submitBtn.innerHTML = originalHtml;
            }, 3000);
        }

        form.reset();
    });
}

/* Sticky header, hamburger navigation, and active link scroll spy */
function initNavbarInteractions() {
    const navbar = document.getElementById('navbar');
    const toggleBtn = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 30) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    if (toggleBtn && navMenu) {
        toggleBtn.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            toggleBtn.setAttribute('aria-expanded', isOpen);
        });

        const allMenuLinks = navMenu.querySelectorAll('a');
        allMenuLinks.forEach((link) => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                toggleBtn.setAttribute('aria-expanded', 'false');
            });
        });

        document.addEventListener('click', (e) => {
            if (!navbar.contains(e.target) && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                toggleBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        const scrollPosition = window.pageYOffset + 130;

        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPosition >= top && scrollPosition < top + height) {
                navLinks.forEach((link) => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
}

/* Micro-interactions: Scroll progress, floating WA pill, spotlight glow, and scroll reveal */
function initScrollAndMicroInteractions() {
    const progressBar = document.getElementById('scroll-progress');
    const floatingWa = document.getElementById('floating-wa');
    const heroSection = document.getElementById('home');

    // Scroll progress bar & floating WhatsApp pill
    function handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBar && docHeight > 0) {
            const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
            progressBar.style.width = `${pct}%`;
        }

        if (floatingWa) {
            const threshold = heroSection ? heroSection.offsetHeight * 0.7 : 400;
            if (scrollTop > threshold) {
                floatingWa.classList.add('visible');
            } else {
                floatingWa.classList.remove('visible');
            }
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Cursor spotlight effect on cyber-hover cards
    const hoverCards = document.querySelectorAll('.cyber-hover');
    hoverCards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // Staggered scroll-reveal animation using IntersectionObserver
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isReducedMotion && 'IntersectionObserver' in window) {
        const revealTargets = document.querySelectorAll(
            '.why-card, .service-card, .project-card, .consultant-card, .faq-item, .contact-info-card, .contact-form-container, .stat-card'
        );

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('reveal-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -30px 0px'
            }
        );

        revealTargets.forEach((el, index) => {
            el.classList.add('reveal-init');
            const delay = (index % 3) * 0.1;
            el.style.transitionDelay = `${delay}s`;
            observer.observe(el);
        });
    }
}
