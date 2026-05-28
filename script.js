/* ============================================
   NEXUS ARCADE LABS - SCRIPT.JS
   Desenvolvido por Davi Elias
   SENAC-DF - Curso Técnico em Desenvolvimento de Sistemas
   ============================================ */

// ==================== AUDIO SYSTEM ====================
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
}

function playSound(type) {
    try {
        initAudio();
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const now = audioCtx.currentTime;

        switch(type) {
            case 'click':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, now);
                osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                osc.start(now);
                osc.stop(now + 0.1);
                break;

            case 'hover':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(400, now);
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
                osc.start(now);
                osc.stop(now + 0.05);
                break;

            case 'win':
                osc.type = 'square';
                osc.frequency.setValueAtTime(523, now);
                osc.frequency.setValueAtTime(659, now + 0.1);
                osc.frequency.setValueAtTime(784, now + 0.2);
                osc.frequency.setValueAtTime(1047, now + 0.3);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
                osc.start(now);
                osc.stop(now + 0.5);
                break;

            case 'lose':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(300, now);
                osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
                osc.start(now);
                osc.stop(now + 0.4);
                break;

            case 'target':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(1000, now);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
                osc.start(now);
                osc.stop(now + 0.08);
                break;

            case 'tick':
                osc.type = 'sine';
                osc.frequency.setValueAtTime(600, now);
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
                osc.start(now);
                osc.stop(now + 0.05);
                break;

            case 'explosion':
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(100, now);
                osc.frequency.exponentialRampToValueAtTime(20, now + 0.5);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
                osc.start(now);
                osc.stop(now + 0.6);
                break;
        }
    } catch (e) {
        console.log('Audio error:', e);
    }
}

// ==================== CUSTOM CURSOR ====================
const cursor = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursor-follower');

if (cursor && cursorFollower) {
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.2;
        cursorY += (mouseY - cursorY) * 0.2;
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;

        cursor.style.left = cursorX - 10 + 'px';
        cursor.style.top = cursorY - 10 + 'px';
        cursorFollower.style.left = followerX - 20 + 'px';
        cursorFollower.style.top = followerY - 20 + 'px';

        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.addEventListener('mousedown', () => {
        cursor.classList.add('click');
        playSound('click');
    });

    document.addEventListener('mouseup', () => {
        cursor.classList.remove('click');
    });

    // Hover effects
    const hoverElements = document.querySelectorAll('a, button, .game-card, .stat-item, .ranking-item, .about-card, .footer-icon, .hacker-cell, .wire, .reflexo-target');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('hover');
            playSound('hover');
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('hover');
        });
    });
}

// ==================== LOADING SCREEN ====================
const loadingScreen = document.getElementById('loading-screen');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');

const loadingMessages = [
    'Inicializando sistema...',
    'Carregando desafios...',
    'Bem-vindo à Nexus Arcade Labs',
    'Sistema pronto. Iniciando...'
];

let loadProgress = 0;
const loadInterval = setInterval(() => {
    loadProgress += Math.random() * 15 + 5;
    if (loadProgress >= 100) {
        loadProgress = 100;
        clearInterval(loadInterval);
        setTimeout(() => {
            if (loadingScreen) {
                loadingScreen.classList.add('hidden');
            }
            initAudio();
        }, 500);
    }
    if (loadingBar) {
        loadingBar.style.width = loadProgress + '%';
    }
    const msgIndex = Math.min(Math.floor(loadProgress / 25), 3);
    if (loadingText) {
        loadingText.textContent = loadingMessages[msgIndex];
    }
}, 200);

// ==================== PARTICLES SYSTEM ====================
const canvas = document.getElementById('particles-canvas');
let particles = [];
let particleCtx = null;

if (canvas) {
    particleCtx = canvas.getContext('2d');

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.2;
            this.color = Math.random() > 0.5 ? '0, 191, 255' : '138, 43, 226';
            this.life = Math.random() * 100 + 50;
            this.maxLife = this.life;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life--;

            if (this.life <= 0 || this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.reset();
            }
        }

        draw() {
            const lifeRatio = this.life / this.maxLife;
            const currentOpacity = this.opacity * lifeRatio;

            particleCtx.beginPath();
            particleCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            particleCtx.fillStyle = `rgba(${this.color}, ${currentOpacity})`;
            particleCtx.fill();

            // Glow effect
            particleCtx.beginPath();
            particleCtx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
            particleCtx.fillStyle = `rgba(${this.color}, ${currentOpacity * 0.1})`;
            particleCtx.fill();
        }
    }

    for (let i = 0; i < 120; i++) {
        particles.push(new Particle());
    }

    let frameCount = 0;
    function animateParticles() {
        frameCount++;
        particleCtx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Draw connections (every 2nd frame for performance)
        if (frameCount % 2 === 0) {
            particles.forEach((p1, i) => {
                particles.slice(i + 1).forEach(p2 => {
                    const dx = p1.x - p2.x;
                    const dy = p1.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 150) {
                        const lifeRatio1 = p1.life / p1.maxLife;
                        const lifeRatio2 = p2.life / p2.maxLife;
                        const avgOpacity = (lifeRatio1 + lifeRatio2) / 2;

                        particleCtx.beginPath();
                        particleCtx.moveTo(p1.x, p1.y);
                        particleCtx.lineTo(p2.x, p2.y);
                        particleCtx.strokeStyle = `rgba(0, 191, 255, ${0.08 * (1 - dist / 150) * avgOpacity})`;
                        particleCtx.lineWidth = 0.5;
                        particleCtx.stroke();
                    }
                });
            });
        }

        requestAnimationFrame(animateParticles);
    }
    animateParticles();
}

// ==================== NAVBAR SCROLL ====================
const navbar = document.getElementById('navbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ==================== HAMBURGER MENU ====================
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
        playSound('click');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

// ==================== SCROLL ANIMATIONS ====================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');

            // Animate counters
            const counters = entry.target.querySelectorAll('.stat-number');
            counters.forEach(counter => {
                const target = parseInt(counter.getAttribute('data-target'));
                if (target && !counter.classList.contains('animated')) {
                    counter.classList.add('animated');
                    animateCounter(counter, target);
                }
            });
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in').forEach(el => {
    observer.observe(el);
});

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 60;
    const duration = 1500;
    const stepTime = duration / 60;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString('pt-BR');
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString('pt-BR');
        }
    }, stepTime);
}

// ==================== GAME CARDS 3D EFFECT ====================
document.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mouse-x', x + '%');
        card.style.setProperty('--mouse-y', y + '%');
    });

    card.addEventListener('mouseleave', () => {
        card.style.setProperty('--mouse-x', '50%');
        card.style.setProperty('--mouse-y', '50%');
    });
});

// ==================== GLOBAL SCORE SYSTEM ====================
let globalScore = parseInt(localStorage.getItem('nexusScore')) || 0;
let gamesCompleted = JSON.parse(localStorage.getItem('nexusGamesCompleted')) || {};

function updateGlobalScore() {
    const scoreEl = document.getElementById('global-score-value');
    const rankEl = document.getElementById('global-score-rank');

    if (scoreEl) scoreEl.textContent = globalScore.toLocaleString('pt-BR');

    let rank = 'Iniciante';
    if (globalScore >= 800) rank = 'Lenda Nexus';
    else if (globalScore >= 600) rank = 'Agente Elite';
    else if (globalScore >= 400) rank = 'Especialista';
    else if (globalScore >= 200) rank = 'Operador';

    if (rankEl) rankEl.textContent = rank;

    localStorage.setItem('nexusScore', globalScore);
    localStorage.setItem('nexusGamesCompleted', JSON.stringify(gamesCompleted));
}

updateGlobalScore();

function addScore(points, gameName) {
    globalScore += Math.max(0, points);
    if (!gamesCompleted[gameName]) {
        gamesCompleted[gameName] = { best: 0, plays: 0, total: 0 };
    }
    gamesCompleted[gameName].plays++;
    gamesCompleted[gameName].total += Math.max(0, points);
    if (points > gamesCompleted[gameName].best) {
        gamesCompleted[gameName].best = points;
    }
    updateGlobalScore();

    // Show score popup
    showScorePopup(points);
}

function showScorePopup(points) {
    const popup = document.createElement('div');
    popup.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: var(--glass-bg);
        backdrop-filter: blur(20px);
        border: 2px solid var(--green-holo);
        border-radius: 20px;
        padding: 30px 50px;
        z-index: 100001;
        font-family: 'Orbitron', sans-serif;
        font-size: 2rem;
        color: var(--green-holo);
        text-shadow: 0 0 20px var(--green-holo);
        animation: popupIn 0.5s ease, popupOut 0.5s ease 1.5s forwards;
        text-align: center;
    `;
    popup.innerHTML = `+${points} PONTOS`;
    document.body.appendChild(popup);

    setTimeout(() => popup.remove(), 2000);
}

// Add popup animations to stylesheet
const popupStyle = document.createElement('style');
popupStyle.textContent = `
    @keyframes popupIn {
        from { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
        to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    }
    @keyframes popupOut {
        from { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        to { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
    }
`;
document.head.appendChild(popupStyle);

// ==================== GAME MODAL ====================
const gameModal = document.getElementById('game-modal');
const gameContainer = document.getElementById('game-container');
let currentGame = null;
let gameInterval = null;
let gameTimerInterval = null;

function openGame(gameType) {
    playSound('click');
    if (gameModal) gameModal.classList.add('active');
    document.body.style.overflow = 'hidden';

    switch(gameType) {
        case 'reflexo':
            initReflexoGame();
            break;
        case 'hacker':
            initHackerGame();
            break;
        case 'bomba':
            initBombaGame();
            break;
        case 'codigo':
            initCodigoGame();
            break;
    }
}

function closeGame() {
    playSound('click');
    if (gameModal) gameModal.classList.remove('active');
    document.body.style.overflow = '';
    if (gameContainer) gameContainer.innerHTML = '';

    if (gameInterval) {
        clearInterval(gameInterval);
        gameInterval = null;
    }
    if (gameTimerInterval) {
        clearInterval(gameTimerInterval);
        gameTimerInterval = null;
    }
    currentGame = null;
}

// ==================== GAME 1: REFLEXO EXTREMO ====================
function initReflexoGame() {
    let phase = 1;
    let score = 0;
    let timeLeft = 30;
    let targetsClicked = 0;
    let wrongClicks = 0;
    let gameActive = false;
    let targetTimeout = null;
    let totalTargets = 0;

    const phases = [
        { time: 30, size: 80, speed: 1500, points: 10 },
        { time: 25, size: 60, speed: 1200, points: 15 },
        { time: 20, size: 40, speed: 900, points: 20 }
    ];

    if (gameContainer) {
        gameContainer.innerHTML = `
            <h2 style="font-family: 'Orbitron', sans-serif; text-align: center; margin-bottom: 20px; color: var(--blue-neon); text-shadow: 0 0 20px var(--blue-neon);">REFLEXO EXTREMO</h2>
            <div class="game-ui">
                <div class="game-score">Pontos: <span id="reflexo-score">0</span></div>
                <div class="game-phase">Fase <span id="reflexo-phase">1</span>/3</div>
                <div class="game-timer" id="reflexo-timer">30</div>
            </div>
            <div class="game-area">
                <div class="reflexo-game" id="reflexo-area"></div>
                <div class="game-start-screen" id="reflexo-start">
                    <h3 style="font-family: 'Orbitron'; font-size: 1.5rem; margin-bottom: 20px; color: var(--blue-neon); text-shadow: 0 0 15px var(--blue-neon);">FASE 1</h3>
                    <p style="margin-bottom: 30px; color: rgba(245,245,245,0.7); line-height: 1.6;">
                        Clique nos alvos o mais rápido possível!<br>
                        <span style="color: var(--green-holo);">+10 por acerto</span> | 
                        <span style="color: var(--red-alert);">-5 por erro</span>
                    </p>
                    <button class="btn btn-primary" onclick="startReflexoPhase()">Iniciar Fase</button>
                </div>
                <div class="game-over-screen" id="reflexo-over">
                    <div class="game-over-title" id="reflexo-result">FASE COMPLETA!</div>
                    <p id="reflexo-stats" style="margin-bottom: 20px; line-height: 1.6;"></p>
                    <button class="btn btn-primary" id="reflexo-next" onclick="nextReflexoPhase()">Próxima Fase</button>
                    <button class="btn btn-secondary" onclick="closeGame()" style="margin-top: 10px;">Sair</button>
                </div>
            </div>
        `;
    }

    window.startReflexoPhase = function() {
        const startScreen = document.getElementById('reflexo-start');
        if (startScreen) startScreen.style.display = 'none';

        gameActive = true;
        const config = phases[phase - 1];
        timeLeft = config.time;

        spawnTarget();

        gameTimerInterval = setInterval(() => {
            timeLeft--;
            const timerEl = document.getElementById('reflexo-timer');
            if (timerEl) timerEl.textContent = timeLeft;

            if (timeLeft <= 5 && timeLeft > 0) {
                playSound('tick');
                if (timerEl) timerEl.style.color = 'var(--red-alert)';
            }

            if (timeLeft <= 0) {
                endReflexoPhase(true);
            }
        }, 1000);
    };

    function spawnTarget() {
        if (!gameActive) return;

        const area = document.getElementById('reflexo-area');
        if (!area) return;

        const config = phases[phase - 1];
        const size = config.size;
        const maxX = Math.max(0, area.offsetWidth - size);
        const maxY = Math.max(0, area.offsetHeight - size);

        const target = document.createElement('div');
        target.className = 'reflexo-target';
        target.style.width = size + 'px';
        target.style.height = size + 'px';
        target.style.left = Math.random() * maxX + 'px';
        target.style.top = Math.random() * maxY + 'px';
        target.textContent = '+' + config.points;

        target.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            if (!gameActive) return;

            score += config.points;
            targetsClicked++;
            totalTargets++;
            playSound('target');

            const scoreEl = document.getElementById('reflexo-score');
            if (scoreEl) scoreEl.textContent = score;

            // Particle burst effect
            createBurst(e.clientX, e.clientY, config.points);

            target.remove();
            clearTimeout(targetTimeout);
            spawnTarget();
        });

        area.appendChild(target);

        targetTimeout = setTimeout(() => {
            if (target.parentNode) {
                target.remove();
                if (gameActive) spawnTarget();
            }
        }, config.speed);
    }

    function createBurst(x, y, points) {
        for (let i = 0; i < 8; i++) {
            const burst = document.createElement('div');
            burst.style.cssText = `
                position: fixed;
                left: ${x}px;
                top: ${y}px;
                width: 6px;
                height: 6px;
                background: var(--green-holo);
                border-radius: 50%;
                pointer-events: none;
                z-index: 10000;
                box-shadow: 0 0 10px var(--green-holo);
            `;
            document.body.appendChild(burst);

            const angle = (Math.PI * 2 * i) / 8;
            const distance = 50 + Math.random() * 30;
            const destX = x + Math.cos(angle) * distance;
            const destY = y + Math.sin(angle) * distance;

            burst.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${destX - x}px, ${destY - y}px) scale(0)`, opacity: 0 }
            ], {
                duration: 500,
                easing: 'ease-out'
            }).onfinish = () => burst.remove();
        }
    }

    const area = document.getElementById('reflexo-area');
    if (area) {
        area.addEventListener('mousedown', (e) => {
            if (!gameActive || e.target.classList.contains('reflexo-target')) return;
            score = Math.max(0, score - 5);
            wrongClicks++;
            const scoreEl = document.getElementById('reflexo-score');
            if (scoreEl) scoreEl.textContent = score;
            playSound('lose');
        });
    }

    function endReflexoPhase(completed) {
        gameActive = false;
        if (gameTimerInterval) {
            clearInterval(gameTimerInterval);
            gameTimerInterval = null;
        }
        clearTimeout(targetTimeout);

        const areaEl = document.getElementById('reflexo-area');
        if (areaEl) {
            areaEl.querySelectorAll('.reflexo-target').forEach(t => t.remove());
        }

        const overScreen = document.getElementById('reflexo-over');
        const resultTitle = document.getElementById('reflexo-result');
        const stats = document.getElementById('reflexo-stats');
        const nextBtn = document.getElementById('reflexo-next');

        if (!overScreen || !resultTitle || !stats || !nextBtn) return;

        if (completed && phase < 3) {
            resultTitle.textContent = 'FASE COMPLETA!';
            resultTitle.className = 'game-over-title win';
            stats.innerHTML = `
                <span style="color: var(--green-holo);">Pontos: ${score}</span><br>
                Alvos: ${targetsClicked} | Erros: ${wrongClicks}
            `;
            nextBtn.style.display = 'inline-block';
            nextBtn.textContent = 'Próxima Fase';
            playSound('win');
        } else if (completed && phase === 3) {
            resultTitle.textContent = 'MISSÃO COMPLETA!';
            resultTitle.className = 'game-over-title win';
            stats.innerHTML = `
                <span style="color: var(--green-holo); font-size: 1.3rem;">Pontuação Final: ${score}</span><br>
                Total de Alvos: ${targetsClicked} | Erros: ${wrongClicks}
            `;
            nextBtn.style.display = 'none';
            playSound('win');
            addScore(score, 'reflexo');
        } else {
            resultTitle.textContent = 'TEMPO ESGOTADO';
            resultTitle.className = 'game-over-title lose';
            stats.innerHTML = `Pontos: ${score} | Alvos: ${targetsClicked}`;
            nextBtn.style.display = 'none';
            playSound('lose');
            addScore(Math.max(0, score), 'reflexo');
        }

        overScreen.classList.add('active');
    }

    window.nextReflexoPhase = function() {
        phase++;
        const overScreen = document.getElementById('reflexo-over');
        const startScreen = document.getElementById('reflexo-start');
        const phaseEl = document.getElementById('reflexo-phase');
        const timerEl = document.getElementById('reflexo-timer');

        if (overScreen) overScreen.classList.remove('active');
        if (startScreen) {
            startScreen.style.display = 'flex';
            const h3 = startScreen.querySelector('h3');
            if (h3) h3.textContent = `FASE ${phase}`;
            const p = startScreen.querySelector('p');
            if (p) {
                const config = phases[phase - 1];
                p.innerHTML = `
                    Clique nos alvos o mais rápido possível!<br>
                    <span style="color: var(--green-holo);">+${config.points} por acerto</span> | 
                    <span style="color: var(--red-alert);">-5 por erro</span>
                `;
            }
        }
        if (phaseEl) phaseEl.textContent = phase;
        if (timerEl) {
            timerEl.textContent = phases[phase - 1].time;
            timerEl.style.color = 'var(--blue-neon)';
        }
    };
}

// ==================== GAME 2: CAÇA AO HACKER ====================
function initHackerGame() {
    let phase = 1;
    let score = 0;
    let foundInPhase = 0;
    let gameActive = false;
    let hackerIndex = -1;
    let startTime = 0;
    let attempts = 0;

    const phases = [
        { grid: 3, hackers: 1, bonus: 20 },
        { grid: 4, hackers: 1, bonus: 20 },
        { grid: 5, hackers: 1, bonus: 20 }
    ];

    const emojis = ['👨‍💻', '👩‍💻', '🕵️', '🤖', '👾', '💻', '📱', '🔌', '📡', '🛰️', '🔭', '🔬', '🧑‍🔬', '👨‍🔬', '👩‍🔬'];

    if (gameContainer) {
        gameContainer.innerHTML = `
            <h2 style="font-family: 'Orbitron', sans-serif; text-align: center; margin-bottom: 20px; color: var(--purple-electric); text-shadow: 0 0 20px var(--purple-electric);">CAÇA AO HACKER</h2>
            <div class="game-ui">
                <div class="game-score">Pontos: <span id="hacker-score">0</span></div>
                <div class="game-phase">Fase <span id="hacker-phase">1</span>/3</div>
                <div class="game-timer" id="hacker-timer">Encontre o hacker!</div>
            </div>
            <div class="game-area">
                <div class="hacker-grid" id="hacker-grid" style="grid-template-columns: repeat(3, 1fr);"></div>
                <div class="game-start-screen" id="hacker-start">
                    <h3 style="font-family: 'Orbitron'; font-size: 1.5rem; margin-bottom: 20px; color: var(--purple-electric); text-shadow: 0 0 15px var(--purple-electric);">FASE 1</h3>
                    <p style="margin-bottom: 30px; color: rgba(245,245,245,0.7); line-height: 1.6;">
                        Encontre o hacker escondido!<br>
                        <span style="color: var(--green-holo);">+50 por acerto</span> | 
                        <span style="color: var(--blue-neon);">+20 bônus por velocidade</span>
                    </p>
                    <button class="btn btn-primary" onclick="startHackerPhase()">Iniciar Fase</button>
                </div>
                <div class="game-over-screen" id="hacker-over">
                    <div class="game-over-title" id="hacker-result">FASE COMPLETA!</div>
                    <p id="hacker-stats" style="margin-bottom: 20px; line-height: 1.6;"></p>
                    <button class="btn btn-primary" id="hacker-next" onclick="nextHackerPhase()">Próxima Fase</button>
                    <button class="btn btn-secondary" onclick="closeGame()" style="margin-top: 10px;">Sair</button>
                </div>
            </div>
        `;
    }

    window.startHackerPhase = function() {
        const startScreen = document.getElementById('hacker-start');
        if (startScreen) startScreen.style.display = 'none';

        gameActive = true;
        foundInPhase = 0;
        attempts = 0;
        startTime = Date.now();
        setupHackerGrid();
    };

    function setupHackerGrid() {
        const grid = document.getElementById('hacker-grid');
        if (!grid) return;

        const config = phases[phase - 1];
        grid.style.gridTemplateColumns = `repeat(${config.grid}, 1fr)`;
        grid.innerHTML = '';

        const totalCells = config.grid * config.grid;
        hackerIndex = Math.floor(Math.random() * totalCells);

        for (let i = 0; i < totalCells; i++) {
            const cell = document.createElement('div');
            cell.className = 'hacker-cell';
            cell.dataset.index = i;

            if (i === hackerIndex) {
                cell.dataset.isHacker = 'true';
            }

            const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
            cell.textContent = randomEmoji;

            cell.addEventListener('click', () => handleHackerClick(cell, i));
            grid.appendChild(cell);
        }
    }

    function handleHackerClick(cell, index) {
        if (!gameActive || cell.classList.contains('revealed') || cell.classList.contains('wrong')) return;

        attempts++;

        if (index === hackerIndex) {
            cell.classList.add('revealed');
            cell.textContent = '👺';

            const timeTaken = (Date.now() - startTime) / 1000;
            const speedBonus = timeTaken < 3 ? 20 : timeTaken < 5 ? 10 : 0;
            score += 50 + speedBonus;
            foundInPhase++;

            playSound('win');
            const scoreEl = document.getElementById('hacker-score');
            if (scoreEl) scoreEl.textContent = score;

            if (foundInPhase >= phases[phase - 1].hackers) {
                setTimeout(() => endHackerPhase(true), 600);
            } else {
                setupHackerGrid();
            }
        } else {
            cell.classList.add('wrong');
            playSound('lose');
        }
    }

    function endHackerPhase(completed) {
        gameActive = false;

        const overScreen = document.getElementById('hacker-over');
        const resultTitle = document.getElementById('hacker-result');
        const stats = document.getElementById('hacker-stats');
        const nextBtn = document.getElementById('hacker-next');

        if (!overScreen || !resultTitle || !stats || !nextBtn) return;

        if (completed && phase < 3) {
            resultTitle.textContent = 'FASE COMPLETA!';
            resultTitle.className = 'game-over-title win';
            stats.innerHTML = `
                <span style="color: var(--green-holo);">Pontos: ${score}</span><br>
                Hackers encontrados: ${foundInPhase} | Tentativas: ${attempts}
            `;
            nextBtn.style.display = 'inline-block';
            playSound('win');
        } else if (completed && phase === 3) {
            resultTitle.textContent = 'MISSÃO COMPLETA!';
            resultTitle.className = 'game-over-title win';
            stats.innerHTML = `
                <span style="color: var(--green-holo); font-size: 1.3rem;">Pontuação Final: ${score}</span><br>
                Tentativas totais: ${attempts}
            `;
            nextBtn.style.display = 'none';
            playSound('win');
            addScore(score, 'hacker');
        }

        overScreen.classList.add('active');
    }

    window.nextHackerPhase = function() {
        phase++;
        const overScreen = document.getElementById('hacker-over');
        const startScreen = document.getElementById('hacker-start');
        const phaseEl = document.getElementById('hacker-phase');

        if (overScreen) overScreen.classList.remove('active');
        if (startScreen) {
            startScreen.style.display = 'flex';
            const h3 = startScreen.querySelector('h3');
            if (h3) h3.textContent = `FASE ${phase}`;
            const p = startScreen.querySelector('p');
            if (p) {
                const config = phases[phase - 1];
                p.innerHTML = `
                    Encontre o hacker entre ${config.grid * config.grid} personagens!<br>
                    <span style="color: var(--green-holo);">+50 por acerto</span> | 
                    <span style="color: var(--blue-neon);">+${config.bonus} bônus por velocidade</span>
                `;
            }
        }
        if (phaseEl) phaseEl.textContent = phase;
    };
}

// ==================== GAME 3: DESARME A BOMBA ====================
function initBombaGame() {
    let phase = 1;
    let score = 0;
    let timeLeft = 15;
    let gameActive = false;
    let correctWire = -1;
    let wiresCut = 0;
    let bombInterval = null;

    const phases = [
        { wires: 4, time: 15 },
        { wires: 6, time: 12 },
        { wires: 8, time: 10 }
    ];

    const wireColors = ['#ff3333', '#00FF99', '#00BFFF', '#FFD700', '#FF6B35', '#9D4EDD', '#FF006E', '#FB5607'];
    const wireNames = ['Vermelho', 'Verde', 'Azul', 'Amarelo', 'Laranja', 'Roxo', 'Rosa', 'Coral'];

    if (gameContainer) {
        gameContainer.innerHTML = `
            <h2 style="font-family: 'Orbitron', sans-serif; text-align: center; margin-bottom: 20px; color: var(--red-alert); text-shadow: 0 0 20px var(--red-alert);">DESARME A BOMBA</h2>
            <div class="game-ui">
                <div class="game-score">Pontos: <span id="bomba-score">0</span></div>
                <div class="game-phase">Fase <span id="bomba-phase">1</span>/3</div>
                <div class="game-timer" id="bomba-timer">15.00</div>
            </div>
            <div class="game-area">
                <div class="bomb-container" id="bomb-container">
                    <div class="bomb-display" id="bomba-display">15.00</div>
                    <div class="bomb-clue" id="bomba-clue">Clique em "Iniciar" para receber a pista...</div>
                    <div class="wires-container" id="wires-container"></div>
                </div>
                <div class="game-start-screen" id="bomba-start">
                    <h3 style="font-family: 'Orbitron'; font-size: 1.5rem; margin-bottom: 20px; color: var(--red-alert); text-shadow: 0 0 15px var(--red-alert);">FASE 1</h3>
                    <p style="margin-bottom: 30px; color: rgba(245,245,245,0.7); line-height: 1.6;">
                        Corte o fio correto antes que o tempo acabe!<br>
                        <span style="color: var(--green-holo);">+50 por sucesso</span> | 
                        <span style="color: var(--blue-neon);">+30 bônus de tempo</span>
                    </p>
                    <button class="btn btn-primary" onclick="startBombaPhase()">Iniciar Fase</button>
                </div>
                <div class="game-over-screen" id="bomba-over">
                    <div class="game-over-title" id="bomba-result"></div>
                    <p id="bomba-stats" style="margin-bottom: 20px; line-height: 1.6;"></p>
                    <button class="btn btn-primary" id="bomba-next" onclick="nextBombaPhase()">Próxima Fase</button>
                    <button class="btn btn-secondary" onclick="closeGame()" style="margin-top: 10px;">Sair</button>
                </div>
            </div>
        `;
    }

    window.startBombaPhase = function() {
        const startScreen = document.getElementById('bomba-start');
        if (startScreen) startScreen.style.display = 'none';

        gameActive = true;
        const config = phases[phase - 1];
        timeLeft = config.time;
        wiresCut = 0;
        setupWires();

        bombInterval = setInterval(() => {
            timeLeft -= 0.01;
            const displayEl = document.getElementById('bomba-display');
            const timerEl = document.getElementById('bomba-timer');

            if (displayEl) displayEl.textContent = timeLeft.toFixed(2);
            if (timerEl) timerEl.textContent = timeLeft.toFixed(2);

            if (timeLeft <= 3 && timeLeft > 0) {
                if (Math.floor(timeLeft * 100) % 10 === 0) {
                    playSound('tick');
                }
            }

            if (timeLeft <= 0) {
                endBombaPhase(false);
            }
        }, 10);
    };

    function setupWires() {
        const container = document.getElementById('wires-container');
        if (!container) return;

        const config = phases[phase - 1];
        container.innerHTML = '';

        correctWire = Math.floor(Math.random() * config.wires);

        const clues = [
            `Corte o fio ${wireNames[correctWire]}`,
            `A solução está na cor ${wireNames[correctWire]}`,
            `O fio ${wireNames[correctWire]} é a chave`,
            `Desconfie do fio ${wireNames[correctWire]}`,
            `A resposta é ${wireNames[correctWire]}`
        ];

        const clueEl = document.getElementById('bomba-clue');
        if (clueEl) clueEl.textContent = clues[Math.floor(Math.random() * clues.length)];

        for (let i = 0; i < config.wires; i++) {
            const wire = document.createElement('div');
            wire.className = 'wire';
            wire.style.background = wireColors[i];
            wire.style.color = (i === 3 || i === 5) ? '#000' : '#fff';
            wire.textContent = i + 1;
            wire.dataset.index = i;

            wire.addEventListener('click', () => handleWireCut(wire, i));
            container.appendChild(wire);
        }
    }

    function handleWireCut(wire, index) {
        if (!gameActive || wire.classList.contains('cut')) return;

        wire.classList.add('cut');
        wiresCut++;

        if (index === correctWire) {
            const timeBonus = Math.floor(timeLeft * 2);
            score += 50 + timeBonus;
            playSound('win');

            const scoreEl = document.getElementById('bomba-score');
            if (scoreEl) scoreEl.textContent = score;

            wire.classList.add('correct');
            endBombaPhase(true);
        } else {
            playSound('lose');
            wire.style.background = '#333';

            if (wiresCut >= Math.ceil(phases[phase - 1].wires / 2)) {
                setTimeout(() => endBombaPhase(false), 500);
            }
        }
    }

    function endBombaPhase(success) {
        gameActive = false;
        if (bombInterval) {
            clearInterval(bombInterval);
            bombInterval = null;
        }

        const overScreen = document.getElementById('bomba-over');
        const resultTitle = document.getElementById('bomba-result');
        const stats = document.getElementById('bomba-stats');
        const nextBtn = document.getElementById('bomba-next');

        if (!overScreen || !resultTitle || !stats || !nextBtn) return;

        if (success && phase < 3) {
            resultTitle.textContent = 'BOMBA DESARMADA!';
            resultTitle.className = 'game-over-title win';
            stats.innerHTML = `
                <span style="color: var(--green-holo);">Pontos: ${score}</span><br>
                Tempo restante: ${timeLeft.toFixed(2)}s
            `;
            nextBtn.style.display = 'inline-block';
            playSound('win');
        } else if (success && phase === 3) {
            resultTitle.textContent = 'TODAS AS BOMBAS DESARMADAS!';
            resultTitle.className = 'game-over-title win';
            stats.innerHTML = `
                <span style="color: var(--green-holo); font-size: 1.3rem;">Pontuação Final: ${score}</span>
            `;
            nextBtn.style.display = 'none';
            playSound('win');
            addScore(score, 'bomba');
        } else {
            resultTitle.textContent = '💥 EXPLOSÃO! 💥';
            resultTitle.className = 'game-over-title lose';
            stats.innerHTML = `
                <span style="color: var(--red-alert);">A bomba explodiu!</span><br>
                Pontos: ${score}
            `;
            nextBtn.style.display = 'none';
            playSound('explosion');
            addScore(Math.max(0, score), 'bomba');
        }

        overScreen.classList.add('active');
    }

    window.nextBombaPhase = function() {
        phase++;
        const overScreen = document.getElementById('bomba-over');
        const startScreen = document.getElementById('bomba-start');
        const phaseEl = document.getElementById('bomba-phase');
        const timerEl = document.getElementById('bomba-timer');
        const displayEl = document.getElementById('bomba-display');

        if (overScreen) overScreen.classList.remove('active');
        if (startScreen) {
            startScreen.style.display = 'flex';
            const h3 = startScreen.querySelector('h3');
            if (h3) h3.textContent = `FASE ${phase}`;
        }
        if (phaseEl) phaseEl.textContent = phase;
        if (timerEl) timerEl.textContent = phases[phase - 1].time.toFixed(2);
        if (displayEl) displayEl.textContent = phases[phase - 1].time.toFixed(2);
    };
}

// ==================== GAME 4: CÓDIGO SECRETO ====================
function initCodigoGame() {
    let phase = 1;
    let score = 0;
    let sequence = [];
    let userSequence = [];
    let gameActive = false;
    let showingSequence = false;
    let codeInputs = [];

    const phases = [
        { numbers: 4, displayTime: 3000 },
        { numbers: 6, displayTime: 2000 },
        { numbers: 8, displayTime: 1000 }
    ];

    if (gameContainer) {
        gameContainer.innerHTML = `
            <h2 style="font-family: 'Orbitron', sans-serif; text-align: center; margin-bottom: 20px; color: var(--green-holo); text-shadow: 0 0 20px var(--green-holo);">CÓDIGO SECRETO</h2>
            <div class="game-ui">
                <div class="game-score">Pontos: <span id="codigo-score">0</span></div>
                <div class="game-phase">Fase <span id="codigo-phase">1</span>/3</div>
                <div class="game-timer" id="codigo-timer">Memorize!</div>
            </div>
            <div class="game-area">
                <div style="text-align: center; padding: 40px;">
                    <div class="code-display" id="codigo-display">????</div>
                    <div class="code-inputs" id="codigo-inputs"></div>
                    <div style="margin-top: 30px;">
                        <button class="btn btn-primary" id="codigo-start-btn" onclick="startCodigoPhase()">Iniciar Fase</button>
                        <button class="btn btn-primary" id="codigo-submit-btn" onclick="checkCodigo()" style="display: none;">Verificar Código</button>
                    </div>
                </div>
                <div class="game-over-screen" id="codigo-over">
                    <div class="game-over-title" id="codigo-result"></div>
                    <p id="codigo-stats" style="margin-bottom: 20px; line-height: 1.6;"></p>
                    <button class="btn btn-primary" id="codigo-next" onclick="nextCodigoPhase()">Próxima Fase</button>
                    <button class="btn btn-secondary" onclick="closeGame()" style="margin-top: 10px;">Sair</button>
                </div>
            </div>
        `;
    }

    window.startCodigoPhase = function() {
        const startBtn = document.getElementById('codigo-start-btn');
        const submitBtn = document.getElementById('codigo-submit-btn');
        const displayEl = document.getElementById('codigo-display');
        const timerEl = document.getElementById('codigo-timer');

        if (startBtn) startBtn.style.display = 'none';
        gameActive = true;
        userSequence = [];
        showingSequence = true;

        const config = phases[phase - 1];
        sequence = [];
        for (let i = 0; i < config.numbers; i++) {
            sequence.push(Math.floor(Math.random() * 10));
        }

        if (displayEl) {
            displayEl.textContent = sequence.join(' ');
            displayEl.style.color = 'var(--green-holo)';
        }
        if (timerEl) timerEl.textContent = 'MEMORIZE!';

        setupInputs(config.numbers);

        // Countdown animation
        let countdown = 3;
        const countdownInterval = setInterval(() => {
            countdown--;
            if (countdown > 0 && timerEl) {
                timerEl.textContent = `MEMORIZE! ${countdown}`;
            }
        }, 1000);

        setTimeout(() => {
            clearInterval(countdownInterval);
            if (displayEl) {
                displayEl.textContent = '????';
                displayEl.style.color = 'var(--blue-neon)';
            }
            if (timerEl) timerEl.textContent = 'DIGITE O CÓDIGO!';
            showingSequence = false;
            if (submitBtn) submitBtn.style.display = 'inline-block';

            const firstInput = document.querySelector('.code-input');
            if (firstInput) firstInput.focus();
        }, config.displayTime);
    };

    function setupInputs(count) {
        const container = document.getElementById('codigo-inputs');
        if (!container) return;

        container.innerHTML = '';
        codeInputs = [];

        for (let i = 0; i < count; i++) {
            const input = document.createElement('input');
            input.type = 'text';
            input.inputMode = 'numeric';
            input.pattern = '[0-9]';
            input.className = 'code-input';
            input.maxLength = 1;
            input.dataset.index = i;
            input.autocomplete = 'off';

            input.addEventListener('input', (e) => {
                const val = e.target.value;
                if (val.length === 1 && /^[0-9]$/.test(val)) {
                    userSequence[i] = parseInt(val);
                    const next = document.querySelectorAll('.code-input')[i + 1];
                    if (next) {
                        next.focus();
                    } else {
                        // Last input - auto submit
                        setTimeout(() => checkCodigo(), 200);
                    }
                } else if (val.length > 0) {
                    e.target.value = '';
                }
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    checkCodigo();
                } else if (e.key === 'Backspace' && e.target.value === '') {
                    const prev = document.querySelectorAll('.code-input')[i - 1];
                    if (prev) {
                        prev.focus();
                        prev.value = '';
                        userSequence[i - 1] = undefined;
                    }
                }
            });

            container.appendChild(input);
            codeInputs.push(input);
        }
    }

    window.checkCodigo = function() {
        if (showingSequence) return;

        const isCorrect = sequence.every((num, i) => num === userSequence[i]);
        const isPerfect = isCorrect && userSequence.length === sequence.length && !userSequence.includes(undefined);

        // Visual feedback on inputs
        codeInputs.forEach((input, i) => {
            if (isCorrect) {
                input.classList.add('correct');
            } else {
                input.classList.add('wrong');
            }
        });

        if (isCorrect) {
            score += 40;
            if (isPerfect) score += 20;
            playSound('win');

            const scoreEl = document.getElementById('codigo-score');
            if (scoreEl) scoreEl.textContent = score;

            setTimeout(() => {
                if (phase < 3) {
                    endCodigoPhase(true, isPerfect);
                } else {
                    endCodigoPhase(true, isPerfect, true);
                }
            }, 500);
        } else {
            playSound('lose');
            setTimeout(() => {
                endCodigoPhase(false);
            }, 800);
        }
    };

    function endCodigoPhase(success, perfect, final) {
        gameActive = false;

        const overScreen = document.getElementById('codigo-over');
        const resultTitle = document.getElementById('codigo-result');
        const stats = document.getElementById('codigo-stats');
        const nextBtn = document.getElementById('codigo-next');

        if (!overScreen || !resultTitle || !stats || !nextBtn) return;

        if (success && !final) {
            resultTitle.textContent = perfect ? 'PERFEITO!' : 'CORRETO!';
            resultTitle.className = 'game-over-title win';
            stats.innerHTML = `
                <span style="color: var(--green-holo);">Pontos: ${score}</span>
                ${perfect ? '<br><span style="color: var(--gold);">+20 Bônus de Perfeição!</span>' : ''}
            `;
            nextBtn.style.display = 'inline-block';
            playSound('win');
        } else if (success && final) {
            resultTitle.textContent = 'TODOS OS CÓDIGOS DECIFRADOS!';
            resultTitle.className = 'game-over-title win';
            stats.innerHTML = `
                <span style="color: var(--green-holo); font-size: 1.3rem;">Pontuação Final: ${score}</span>
            `;
            nextBtn.style.display = 'none';
            playSound('win');
            addScore(score, 'codigo');
        } else {
            resultTitle.textContent = 'CÓDIGO ERRADO!';
            resultTitle.className = 'game-over-title lose';
            stats.innerHTML = `
                <span style="color: var(--red-alert);">Sequência correta: ${sequence.join(' ')}</span><br>
                Pontos: ${score}
            `;
            nextBtn.style.display = 'none';
            playSound('lose');
            addScore(Math.max(0, score), 'codigo');
        }

        overScreen.classList.add('active');
    }

    window.nextCodigoPhase = function() {
        phase++;
        const overScreen = document.getElementById('codigo-over');
        const startBtn = document.getElementById('codigo-start-btn');
        const submitBtn = document.getElementById('codigo-submit-btn');
        const displayEl = document.getElementById('codigo-display');
        const phaseEl = document.getElementById('codigo-phase');
        const timerEl = document.getElementById('codigo-timer');
        const inputsContainer = document.getElementById('codigo-inputs');

        if (overScreen) overScreen.classList.remove('active');
        if (startBtn) startBtn.style.display = 'inline-block';
        if (submitBtn) submitBtn.style.display = 'none';
        if (displayEl) {
            displayEl.textContent = '????';
            displayEl.style.color = 'var(--green-holo)';
        }
        if (phaseEl) phaseEl.textContent = phase;
        if (timerEl) timerEl.textContent = 'Memorize!';
        if (inputsContainer) inputsContainer.innerHTML = '';
    };
}

// ==================== CONTACT FORM ====================
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        playSound('win');

        // Create success message
        const btn = contactForm.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = '✓ MENSAGEM TRANSMITIDA';
        btn.style.background = 'linear-gradient(135deg, var(--green-holo), var(--blue-neon))';

        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
            contactForm.reset();
        }, 3000);
    });
}

// ==================== PARALLAX EFFECT ====================
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
});

// ==================== KEYBOARD SHORTCUTS ====================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeGame();
    }
});

// ==================== SMOOTH SCROLL FOR NAV LINKS ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ==================== PERFORMANCE: Pause particles when not visible ====================
let particlesVisible = true;
const heroSection = document.getElementById('hero');

if (heroSection && 'IntersectionObserver' in window) {
    const particleObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            particlesVisible = entry.isIntersecting;
        });
    }, { threshold: 0 });

    particleObserver.observe(heroSection);
}

console.log('%c NEXUS ARCADE LABS ', 'background: linear-gradient(135deg, #00BFFF, #8A2BE2); color: #050505; font-size: 20px; font-weight: bold; padding: 10px 20px; border-radius: 5px;');
console.log('%c Sistema inicializado com sucesso. ', 'color: #00FF99; font-size: 14px;');
console.log('%c Desenvolvido por Davi Elias - SENAC-DF ', 'color: #00BFFF; font-size: 12px;');