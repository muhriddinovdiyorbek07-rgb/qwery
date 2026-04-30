// ── Particle System ──
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
});

const PARTICLE_COUNT = 60;
let particles = [];
let mouse = { x: null, y: null };

document.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.6;
        this.speedY = (Math.random() - 0.5) * 0.6;
        this.opacity = Math.random() * 0.5 + 0.1;
        const colors = ['255,77,0', '255,140,0', '0,136,204', '188,24,136'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (mouse.x && mouse.y) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 120) {
                this.x -= dx * 0.02;
                this.y -= dy * 0.02;
            }
        }
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
            this.reset();
        }
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = `rgb(${this.color})`;
        ctx.shadowColor = `rgb(${this.color})`;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
}

function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 100) {
                ctx.save();
                ctx.globalAlpha = (1 - dist/100) * 0.08;
                ctx.strokeStyle = '#ff4d00';
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
                ctx.restore();
            }
        }
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// ── Counter Animation ──
function animateCounter(el, target, duration = 1800) {
    const start = performance.now();
    const update = (time) => {
        const elapsed = time - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(ease * target);
        el.textContent = value + (target >= 100 ? '+' : '');
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = target + (target >= 100 ? '+' : '');
    };
    requestAnimationFrame(update);
}

// Intersection Observer for counters
const statNums = document.querySelectorAll('.stat-number');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const target = parseInt(entry.target.dataset.target);
            animateCounter(entry.target, target);
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

statNums.forEach(el => observer.observe(el));

// ── 3D Tilt Effect on Container ──
const container = document.getElementById('main-container');

container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    const rotX = dy * -6;
    const rotY = dx * 6;
    container.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.01)`;
    container.style.transition = 'transform 0.1s ease';
});

container.addEventListener('mouseleave', () => {
    container.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
    container.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
});

// ── Click Ripple Effect ──
document.querySelectorAll('.link-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const ripple = document.createElement('div');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2;
        ripple.style.cssText = `
            position:absolute; border-radius:50%; pointer-events:none;
            width:${size}px; height:${size}px;
            left:${e.clientX - rect.left - size/2}px;
            top:${e.clientY - rect.top - size/2}px;
            background:rgba(255,255,255,0.15);
            transform:scale(0); z-index:99;
            animation: rippleAnim 0.6s ease-out forwards;
        `;
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
    });
});

// Ripple keyframes via JS
const style = document.createElement('style');
style.textContent = `
    @keyframes rippleAnim {
        to { transform: scale(1); opacity: 0; }
    }
`;
document.head.appendChild(style);

// ── Glitch Effect on Name ──
const nameEl = document.querySelector('.profile-name');
let glitchInterval;

nameEl.addEventListener('mouseenter', () => {
    let count = 0;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';
    const original = nameEl.querySelector('.name-text').dataset.text;
    glitchInterval = setInterval(() => {
        const span = nameEl.querySelector('.name-text');
        if (count < 8) {
            span.textContent = original.split('').map((ch, i) => {
                if (ch === ' ') return ' ';
                return Math.random() > 0.7 ? chars[Math.floor(Math.random() * chars.length)] : ch;
            }).join('');
            count++;
        } else {
            span.textContent = original;
            clearInterval(glitchInterval);
        }
    }, 60);
});
