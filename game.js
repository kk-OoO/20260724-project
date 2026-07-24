// --- CyberNeon Brick Breaker Engine ---

class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playHit(freq = 440, type = 'sine', duration = 0.08) {
        if (!this.enabled || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.4, this.ctx.currentTime + duration);

            gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {}
    }

    playBrickBreak(combo = 1) {
        if (!this.enabled || !this.ctx) return;
        const baseFreq = 300 + Math.min(combo * 40, 600);
        this.playHit(baseFreq, 'triangle', 0.12);
    }

    playPaddleHit() {
        this.playHit(220, 'sine', 0.1);
    }

    playLaser() {
        if (!this.enabled || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(800, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.15);

            gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.15);
        } catch (e) {}
    }

    playPowerUp() {
        if (!this.enabled || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.25);

            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(now + 0.25);
        } catch (e) {}
    }

    playLoseLife() {
        if (!this.enabled || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(250, now);
            osc.frequency.exponentialRampToValueAtTime(60, now + 0.4);

            gain.gain.setValueAtTime(0.4, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(now + 0.4);
        } catch (e) {}
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size = Math.random() * 3 + 2;
        this.alpha = 1;
        this.decay = Math.random() * 0.03 + 0.015;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.96;
        this.vy *= 0.96;
        this.alpha -= this.decay;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'MULTI', 'WIDE', 'LASER', 'SHIELD'
        this.vy = 2.2;
        this.width = 28;
        this.height = 28;
        
        switch (type) {
            case 'MULTI': this.color = '#00f3ff'; this.symbol = '⚡'; break;
            case 'WIDE': this.color = '#00ff66'; this.symbol = '↔️'; break;
            case 'LASER': this.color = '#ff007f'; this.symbol = '🔫'; break;
            case 'SHIELD': this.color = '#ffe600'; this.symbol = '🛡️'; break;
        }
    }

    update() {
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 10, 25, 0.8)';
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height, 8);
        ctx.fill();
        ctx.stroke();

        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, this.x, this.y);
        ctx.restore();
    }
}

class LaserBeam {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vy = -12;
        this.width = 4;
        this.height = 16;
    }

    update() {
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.save();
        ctx.fillStyle = '#ff007f';
        ctx.shadowColor = '#ff007f';
        ctx.shadowBlur = 12;
        ctx.fillRect(this.x - this.width/2, this.y, this.width, this.height);
        ctx.restore();
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.sound = new SoundManager();

        // UI elements
        this.scoreEl = document.getElementById('score-val');
        this.highScoreEl = document.getElementById('high-score-val');
        this.stageEl = document.getElementById('stage-val');
        this.livesContainer = document.getElementById('lives-container');
        this.comboEl = document.getElementById('combo-display');

        this.startOverlay = document.getElementById('start-overlay');
        this.pauseOverlay = document.getElementById('pause-overlay');
        this.gameoverOverlay = document.getElementById('gameover-overlay');
        this.stageOverlay = document.getElementById('stage-overlay');

        this.finalScoreEl = document.getElementById('final-score');
        this.newHighMsg = document.getElementById('new-highscore-msg');
        this.clearedStageEl = document.getElementById('cleared-stage');

        // Buttons
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('resume-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('next-stage-btn').addEventListener('click', () => this.nextStage());
        document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
        
        const soundBtn = document.getElementById('sound-btn');
        soundBtn.addEventListener('click', () => {
            this.sound.enabled = !this.sound.enabled;
            soundBtn.textContent = this.sound.enabled ? '🔊' : '🔇';
        });

        // Game Constants & Variables
        this.state = 'START'; // START, PLAYING, PAUSED, GAMEOVER, STAGE_CLEAR
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('cyber_neon_highscore') || '0', 10);
        this.lives = 3;
        this.stage = 1;
        this.combo = 0;
        this.comboTimer = null;

        // Paddle
        this.paddleDefaultWidth = 110;
        this.paddleHeight = 16;
        this.paddleX = (this.canvas.width - this.paddleDefaultWidth) / 2;
        this.paddleY = this.canvas.height - 35;
        this.paddleWidth = this.paddleDefaultWidth;
        this.paddleSpeed = 8;
        this.hasLaser = false;
        this.laserTimer = 0;
        this.wideTimer = 0;

        // Balls
        this.balls = [];
        
        // Bricks, Particles, PowerUps, Lasers
        this.bricks = [];
        this.particles = [];
        this.powerUps = [];
        this.lasers = [];
        this.hasFloorShield = false;

        // Controls
        this.keys = { left: false, right: false, space: false };
        this.mouseX = null;

        this.initInput();
        this.updateHUD();
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);
    }

    initInput() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
            if (e.code === 'Space') {
                e.preventDefault();
                this.handleAction();
            }
            if (e.code === 'KeyP') this.togglePause();
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
        });

        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
        });

        this.canvas.addEventListener('click', () => {
            this.sound.init();
            this.handleAction();
        });
    }

    handleAction() {
        if (this.state !== 'PLAYING') return;

        // Launch stuck balls
        this.balls.forEach(b => {
            if (b.stuck) {
                b.stuck = false;
                b.vx = (Math.random() - 0.5) * 4;
                b.vy = -6.5;
            }
        });

        // Fire laser if enabled
        if (this.hasLaser) {
            this.lasers.push(new LaserBeam(this.paddleX + 10, this.paddleY));
            this.lasers.push(new LaserBeam(this.paddleX + this.paddleWidth - 10, this.paddleY));
            this.sound.playLaser();
        }
    }

    startGame() {
        this.sound.init();
        this.score = 0;
        this.lives = 3;
        this.stage = 1;
        this.startStage();
        
        this.startOverlay.classList.add('hidden');
        this.gameoverOverlay.classList.add('hidden');
        this.pauseOverlay.classList.add('hidden');
        this.stageOverlay.classList.add('hidden');
        this.state = 'PLAYING';
    }

    nextStage() {
        this.stage++;
        this.startStage();
        this.stageOverlay.classList.add('hidden');
        this.state = 'PLAYING';
    }

    startStage() {
        this.resetPaddle();
        this.resetBall();
        this.createBricks();
        this.particles = [];
        this.powerUps = [];
        this.lasers = [];
        this.hasFloorShield = false;
        this.updateHUD();
    }

    resetPaddle() {
        this.paddleWidth = this.paddleDefaultWidth;
        this.paddleX = (this.canvas.width - this.paddleWidth) / 2;
        this.hasLaser = false;
        this.laserTimer = 0;
        this.wideTimer = 0;
    }

    resetBall() {
        this.balls = [{
            x: this.paddleX + this.paddleWidth / 2,
            y: this.paddleY - 10,
            vx: 0,
            vy: 0,
            radius: 8,
            stuck: true,
            trail: []
        }];
    }

    createBricks() {
        this.bricks = [];
        const rows = 5 + Math.min(this.stage - 1, 3);
        const cols = 9;
        const padding = 8;
        const offsetTop = 60;
        const offsetLeft = 40;
        const brickWidth = (this.canvas.width - offsetLeft * 2 - (cols - 1) * padding) / cols;
        const brickHeight = 22;

        const colors = [
            '#ff007f', // Pink
            '#9d00ff', // Purple
            '#00f3ff', // Cyan
            '#00ff66', // Green
            '#ffe600'  // Gold
        ];

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                // Pattern variations
                if (this.stage % 2 === 0 && (r + c) % 2 === 1 && Math.random() < 0.2) continue;

                const color = colors[r % colors.length];
                const hp = (r === 0 && this.stage >= 2) ? 2 : 1;

                this.bricks.push({
                    x: offsetLeft + c * (brickWidth + padding),
                    y: offsetTop + r * (brickHeight + padding),
                    w: brickWidth,
                    h: brickHeight,
                    color: color,
                    hp: hp,
                    maxHp: hp,
                    points: (rows - r) * 10
                });
            }
        }
    }

    togglePause() {
        if (this.state === 'PLAYING') {
            this.state = 'PAUSED';
            this.pauseOverlay.classList.remove('hidden');
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAYING';
            this.pauseOverlay.classList.add('hidden');
        }
    }

    spawnParticles(x, y, color, count = 12) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    triggerCombo() {
        this.combo++;
        if (this.comboTimer) clearTimeout(this.comboTimer);

        if (this.combo >= 2) {
            this.comboEl.textContent = `${this.combo}x COMBO!`;
            this.comboEl.classList.remove('hidden');
            // Re-trigger animation
            this.comboEl.style.animation = 'none';
            this.comboEl.offsetHeight; // trigger reflow
            this.comboEl.style.animation = null;
        }

        this.comboTimer = setTimeout(() => {
            this.combo = 0;
            this.comboEl.classList.add('hidden');
        }, 1800);
    }

    update() {
        if (this.state !== 'PLAYING') return;

        // 1. Paddle movement
        if (this.mouseX !== null) {
            this.paddleX = this.mouseX - this.paddleWidth / 2;
        } else {
            if (this.keys.left) this.paddleX -= this.paddleSpeed;
            if (this.keys.right) this.paddleX += this.paddleSpeed;
        }
        // Clamp paddle position
        this.paddleX = Math.max(0, Math.min(this.canvas.width - this.paddleWidth, this.paddleX));

        // Timers for powerups
        if (this.laserTimer > 0) {
            this.laserTimer -= 1/60;
            if (this.laserTimer <= 0) this.hasLaser = false;
        }
        if (this.wideTimer > 0) {
            this.wideTimer -= 1/60;
            if (this.wideTimer <= 0) this.paddleWidth = this.paddleDefaultWidth;
        }

        // 2. Lasers
        for (let i = this.lasers.length - 1; i >= 0; i--) {
            const l = this.lasers[i];
            l.update();

            // Collision with bricks
            let hit = false;
            for (let b of this.bricks) {
                if (b.hp > 0 && l.x >= b.x && l.x <= b.x + b.w && l.y >= b.y && l.y <= b.y + b.h) {
                    b.hp--;
                    hit = true;
                    this.spawnParticles(l.x, l.y, b.color, 6);
                    if (b.hp <= 0) {
                        this.onBrickDestroyed(b);
                    } else {
                        this.sound.playHit(500);
                    }
                    break;
                }
            }
            if (hit || l.y < 0) {
                this.lasers.splice(i, 1);
            }
        }

        // 3. Balls movement & collision
        for (let i = this.balls.length - 1; i >= 0; i--) {
            const b = this.balls[i];

            if (b.stuck) {
                b.x = this.paddleX + this.paddleWidth / 2;
                b.y = this.paddleY - b.radius;
                continue;
            }

            // Save trail
            b.trail.push({ x: b.x, y: b.y });
            if (b.trail.length > 8) b.trail.shift();

            b.x += b.vx;
            b.y += b.vy;

            // Wall Collision
            if (b.x - b.radius <= 0) {
                b.x = b.radius;
                b.vx *= -1;
                this.sound.playPaddleHit();
            } else if (b.x + b.radius >= this.canvas.width) {
                b.x = this.canvas.width - b.radius;
                b.vx *= -1;
                this.sound.playPaddleHit();
            }

            if (b.y - b.radius <= 0) {
                b.y = b.radius;
                b.vy *= -1;
                this.sound.playPaddleHit();
            }

            // Floor Collision / Shield
            if (b.y + b.radius >= this.canvas.height) {
                if (this.hasFloorShield) {
                    b.y = this.canvas.height - b.radius - 6;
                    b.vy *= -1;
                    this.hasFloorShield = false;
                    this.sound.playPaddleHit();
                    this.spawnParticles(b.x, b.y, '#ffe600', 15);
                } else {
                    // Ball lost
                    this.balls.splice(i, 1);
                    continue;
                }
            }

            // Paddle Collision
            if (b.vy > 0 &&
                b.y + b.radius >= this.paddleY &&
                b.y - b.radius <= this.paddleY + this.paddleHeight &&
                b.x >= this.paddleX - 4 &&
                b.x <= this.paddleX + this.paddleWidth + 4) {

                b.y = this.paddleY - b.radius;
                // Calculate bounce angle depending on hit location
                const hitPoint = (b.x - (this.paddleX + this.paddleWidth / 2)) / (this.paddleWidth / 2);
                const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
                const angle = hitPoint * (Math.PI / 3); // max 60 deg

                b.vx = speed * Math.sin(angle);
                b.vy = -speed * Math.cos(angle);

                this.sound.playPaddleHit();
                this.spawnParticles(b.x, b.y, '#00f3ff', 5);
            }

            // Brick Collision
            for (let brick of this.bricks) {
                if (brick.hp <= 0) continue;

                if (b.x + b.radius > brick.x &&
                    b.x - b.radius < brick.x + brick.w &&
                    b.y + b.radius > brick.y &&
                    b.y - b.radius < brick.y + brick.h) {

                    // Simple bounce direction logic
                    const prevX = b.x - b.vx;
                    const prevY = b.y - b.vy;

                    if (prevX + b.radius <= brick.x || prevX - b.radius >= brick.x + brick.w) {
                        b.vx *= -1;
                    } else {
                        b.vy *= -1;
                    }

                    brick.hp--;
                    this.triggerCombo();

                    if (brick.hp <= 0) {
                        this.onBrickDestroyed(brick);
                    } else {
                        this.sound.playHit(450);
                        this.spawnParticles(b.x, b.y, brick.color, 4);
                    }
                    break;
                }
            }
        }

        // Check lose life / Game Over
        if (this.balls.length === 0) {
            this.lives--;
            this.sound.playLoseLife();
            this.updateHUD();

            if (this.lives <= 0) {
                this.gameOver();
            } else {
                this.resetBall();
            }
        }

        // 4. PowerUps
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const p = this.powerUps[i];
            p.update();

            // Catch powerup
            if (p.y + p.height/2 >= this.paddleY &&
                p.y - p.height/2 <= this.paddleY + this.paddleHeight &&
                p.x >= this.paddleX && p.x <= this.paddleX + this.paddleWidth) {
                
                this.applyPowerUp(p.type);
                this.sound.playPowerUp();
                this.spawnParticles(p.x, p.y, p.color, 12);
                this.powerUps.splice(i, 1);
                continue;
            }

            if (p.y > this.canvas.height + 20) {
                this.powerUps.splice(i, 1);
            }
        }

        // 5. Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update();
            if (p.alpha <= 0) this.particles.splice(i, 1);
        }

        // 6. Check Stage Clear
        const remaining = this.bricks.filter(b => b.hp > 0).length;
        if (remaining === 0) {
            this.state = 'STAGE_CLEAR';
            this.clearedStageEl.textContent = this.stage;
            this.stageOverlay.classList.remove('hidden');
        }
    }

    onBrickDestroyed(brick) {
        const mult = Math.max(1, this.combo);
        this.score += brick.points * mult;
        this.updateHUD();
        this.sound.playBrickBreak(this.combo);
        this.spawnParticles(brick.x + brick.w / 2, brick.y + brick.h / 2, brick.color, 14);

        // Chance to spawn PowerUp (20%)
        if (Math.random() < 0.22) {
            const types = ['MULTI', 'WIDE', 'LASER', 'SHIELD'];
            const type = types[Math.floor(Math.random() * types.length)];
            this.powerUps.push(new PowerUp(brick.x + brick.w / 2, brick.y + brick.h / 2, type));
        }
    }

    applyPowerUp(type) {
        switch (type) {
            case 'MULTI':
                if (this.balls.length > 0) {
                    const src = this.balls[0];
                    for (let a of [-0.6, 0.6]) {
                        this.balls.push({
                            x: src.x,
                            y: src.y,
                            vx: src.vx * Math.cos(a) - src.vy * Math.sin(a),
                            vy: src.vx * Math.sin(a) + src.vy * Math.cos(a),
                            radius: src.radius,
                            stuck: false,
                            trail: []
                        });
                    }
                }
                break;
            case 'WIDE':
                this.paddleWidth = this.paddleDefaultWidth * 1.5;
                this.wideTimer = 10; // 10 sec
                break;
            case 'LASER':
                this.hasLaser = true;
                this.laserTimer = 8; // 8 sec
                break;
            case 'SHIELD':
                this.hasFloorShield = true;
                break;
        }
    }

    gameOver() {
        this.state = 'GAMEOVER';
        this.finalScoreEl.textContent = this.score;

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('cyber_neon_highscore', this.highScore);
            this.newHighMsg.classList.remove('hidden');
        } else {
            this.newHighMsg.classList.add('hidden');
        }

        this.updateHUD();
        this.gameoverOverlay.classList.remove('hidden');
    }

    updateHUD() {
        this.scoreEl.textContent = String(this.score).padStart(5, '0');
        this.highScoreEl.textContent = String(this.highScore).padStart(5, '0');
        this.stageEl.textContent = this.stage;

        this.livesContainer.innerHTML = '';
        for (let i = 0; i < this.lives; i++) {
            const heart = document.createElement('span');
            heart.textContent = '❤️';
            this.livesContainer.appendChild(heart);
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Floor Shield if active
        if (this.hasFloorShield) {
            this.ctx.save();
            this.ctx.strokeStyle = '#ffe600';
            this.ctx.lineWidth = 4;
            this.ctx.shadowColor = '#ffe600';
            this.ctx.shadowBlur = 12;
            this.ctx.beginPath();
            this.ctx.moveTo(0, this.canvas.height - 2);
            this.ctx.lineTo(this.canvas.width, this.canvas.height - 2);
            this.ctx.stroke();
            this.ctx.restore();
        }

        // Draw Bricks
        for (let b of this.bricks) {
            if (b.hp <= 0) continue;
            this.ctx.save();
            this.ctx.fillStyle = b.color;
            this.ctx.shadowColor = b.color;
            this.ctx.shadowBlur = (b.hp > 1) ? 14 : 8;
            this.ctx.globalAlpha = (b.hp < b.maxHp) ? 0.6 : 1;

            this.ctx.beginPath();
            this.ctx.roundRect(b.x, b.y, b.w, b.h, 4);
            this.ctx.fill();

            // Inner outline
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 1;
            this.ctx.globalAlpha = 0.3;
            this.ctx.stroke();

            this.ctx.restore();
        }

        // Draw Paddle
        this.ctx.save();
        const paddleGradient = this.ctx.createLinearGradient(this.paddleX, 0, this.paddleX + this.paddleWidth, 0);
        paddleGradient.addColorStop(0, this.hasLaser ? '#ff007f' : '#00f3ff');
        paddleGradient.addColorStop(1, this.hasLaser ? '#ffe600' : '#9d00ff');

        this.ctx.fillStyle = paddleGradient;
        this.ctx.shadowColor = this.hasLaser ? '#ff007f' : '#00f3ff';
        this.ctx.shadowBlur = 15;

        this.ctx.beginPath();
        this.ctx.roundRect(this.paddleX, this.paddleY, this.paddleWidth, this.paddleHeight, 8);
        this.ctx.fill();

        // Laser cannons indicators
        if (this.hasLaser) {
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillRect(this.paddleX + 8, this.paddleY - 4, 4, 6);
            this.ctx.fillRect(this.paddleX + this.paddleWidth - 12, this.paddleY - 4, 4, 6);
        }
        this.ctx.restore();

        // Draw Balls
        for (let b of this.balls) {
            // Draw Ball Trail
            for (let i = 0; i < b.trail.length; i++) {
                const pt = b.trail[i];
                const alpha = (i + 1) / b.trail.length * 0.4;
                this.ctx.save();
                this.ctx.globalAlpha = alpha;
                this.ctx.fillStyle = '#00f3ff';
                this.ctx.beginPath();
                this.ctx.arc(pt.x, pt.y, b.radius * (0.4 + 0.6 * (i / b.trail.length)), 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.restore();
            }

            // Ball Body
            this.ctx.save();
            this.ctx.fillStyle = '#ffffff';
            this.ctx.shadowColor = '#00f3ff';
            this.ctx.shadowBlur = 15;
            this.ctx.beginPath();
            this.ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }

        // Draw Lasers
        for (let l of this.lasers) {
            l.draw(this.ctx);
        }

        // Draw PowerUps
        for (let p of this.powerUps) {
            p.draw(this.ctx);
        }

        // Draw Particles
        for (let p of this.particles) {
            p.draw(this.ctx);
        }
    }

    loop() {
        this.update();
        this.draw();
        requestAnimationFrame(this.loop);
    }
}

// Launch Game on Load
window.addEventListener('DOMContentLoaded', () => {
    new Game();
});
