const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const mainMenu = document.getElementById('main-menu');
const gameOverMenu = document.getElementById('game-over-menu');
const shopMenu = document.getElementById('shop-menu');
const hud = document.getElementById('hud');
const btnPlay = document.getElementById('btn-play');
const btnRestart = document.getElementById('btn-restart');
const btnMenu = document.getElementById('btn-menu');
const btnShop = document.getElementById('btn-shop');
const btnShopBack = document.getElementById('btn-shop-back');
const bgm = document.getElementById('bgm');
bgm.volume = 0.5;

// Game State
let gameState = 'MENU'; // MENU, PLAYING, GAMEOVER
let animationId;
let score = 0;
let dataCubesSession = 0;
let frames = 0;
let gameSpeed = 5;
let gravity = 0.6;

// Persisted Data
let highScore = 0;
let totalDataCubes = 0;
let currentSkin = 'default';

// Colors based on skins
const SKINS = {
    default: { color: '#66fcf1', trail: 'rgba(102, 252, 241, 0.5)' },
    neon_pink: { color: '#ff00ff', trail: 'rgba(255, 0, 255, 0.5)' },
    plasma: { color: '#ffff00', trail: 'rgba(255, 255, 0, 0.5)' },
    crimson: { color: '#ff0033', trail: 'rgba(255, 0, 51, 0.5)' }
};

// Load storage
function loadData() {
    chrome.storage.local.get(['highScore', 'dataCubes', 'equippedSkin'], (res) => {
        highScore = res.highScore || 0;
        totalDataCubes = res.dataCubes || 0;
        currentSkin = res.equippedSkin || 'default';
        updateMenuStats();
    });
}
loadData();

function updateMenuStats() {
    document.getElementById('menu-highscore').innerText = Math.floor(highScore);
    document.getElementById('menu-datacubes').innerText = totalDataCubes;
}

function saveData() {
    chrome.storage.local.set({
        highScore: highScore,
        dataCubes: totalDataCubes
    });
}

// Player Object
const player = {
    x: 50,
    y: 200,
    size: 24,
    dy: 0,
    jumpForce: -10,
    grounded: false,
    trail: [],
    
    draw() {
        const skin = SKINS[currentSkin] || SKINS.default;
        
        // Draw trail
        this.trail.forEach((t, i) => {
            ctx.fillStyle = skin.trail;
            const size = this.size * (i / this.trail.length);
            ctx.fillRect(t.x + (this.size-size)/2, t.y + (this.size-size)/2, size, size);
        });
        
        // Draw Player
        ctx.fillStyle = skin.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = skin.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.shadowBlur = 0;
    },
    
    update() {
        this.dy += gravity;
        this.y += this.dy;
        
        // Ground Collision (Floor at y=350)
        if (this.y + this.size >= 350) {
            this.y = 350 - this.size;
            this.dy = 0;
            this.grounded = true;
        } else {
            this.grounded = false;
        }
        
        // Trail Logic
        this.trail.push({x: this.x, y: this.y});
        if (this.trail.length > 10) this.trail.shift();
        for(let i=0; i<this.trail.length; i++){
            this.trail[i].x -= gameSpeed;
        }
    },
    
    jump() {
        if (this.grounded) {
            this.dy = this.jumpForce;
            this.grounded = false;
            createParticles(this.x + this.size/2, this.y + this.size, 5, '#fff');
        }
    }
};

// Obstacles & Collectibles
let obstacles = [];
let collectibles = [];
let particles = [];

function spawnObstacle() {
    const size = 30 + Math.random() * 20;
    obstacles.push({
        x: canvas.width,
        y: 350 - size,
        width: size,
        height: size
    });
}

function spawnCollectible() {
    collectibles.push({
        x: canvas.width,
        y: 350 - 60 - Math.random() * 100,
        size: 15,
        angle: 0
    });
}

function createParticles(x, y, count, color) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x, y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 1.0,
            color: color
        });
    }
}

function resetGame() {
    player.y = 200;
    player.dy = 0;
    player.trail = [];
    obstacles = [];
    collectibles = [];
    particles = [];
    score = 0;
    dataCubesSession = 0;
    frames = 0;
    gameSpeed = 5;
    loadData(); // Ensure latest skin is loaded
}

function startGame() {
    resetGame();
    gameState = 'PLAYING';
    mainMenu.classList.remove('active');
    gameOverMenu.classList.remove('active');
    hud.classList.remove('hidden');
    bgm.play().catch(e => console.log("Audio play blocked", e));
    animate();
}

function gameOver() {
    gameState = 'GAMEOVER';
    hud.classList.add('hidden');
    bgm.pause();
    bgm.currentTime = 0;
    createParticles(player.x + player.size/2, player.y + player.size/2, 30, SKINS[currentSkin].color);
    
    // Draw one last frame with explosion
    draw();
    
    setTimeout(() => {
        gameOverMenu.classList.add('active');
        document.getElementById('go-score').innerText = Math.floor(score);
        document.getElementById('go-datacubes').innerText = "+" + dataCubesSession;
        
        totalDataCubes += dataCubesSession;
        
        const newRecordMsg = document.getElementById('new-highscore-msg');
        if (score > highScore) {
            highScore = score;
            newRecordMsg.classList.remove('hidden');
        } else {
            newRecordMsg.classList.add('hidden');
        }
        
        saveData();
    }, 500);
}

// Input Handling
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (gameState === 'PLAYING') player.jump();
        else if (gameState === 'MENU') startGame();
        else if (gameState === 'GAMEOVER' && gameOverMenu.classList.contains('active')) startGame();
    }
});
window.addEventListener('mousedown', () => {
    if (gameState === 'PLAYING') player.jump();
});

// Buttons
btnPlay.addEventListener('click', startGame);
btnRestart.addEventListener('click', startGame);
btnMenu.addEventListener('click', () => {
    gameOverMenu.classList.remove('active');
    mainMenu.classList.add('active');
    updateMenuStats();
    drawBackground(); // Clear canvas
});
btnShop.addEventListener('click', () => {
    mainMenu.classList.remove('active');
    shopMenu.classList.add('active');
});
btnShopBack.addEventListener('click', () => {
    shopMenu.classList.remove('active');
    mainMenu.classList.add('active');
    loadData(); // Refresh UI incase skin changed
});
document.getElementById('btn-options').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
});

function drawBackground() {
    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Floor
    ctx.fillStyle = '#1f2833';
    ctx.fillRect(0, 350, canvas.width, 50);
    ctx.strokeStyle = '#45a29e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 350);
    ctx.lineTo(canvas.width, 350);
    ctx.stroke();
    
    // Grid Lines (moving)
    const offset = (frames * gameSpeed) % 40;
    ctx.strokeStyle = 'rgba(69, 162, 158, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= canvas.width; i += 40) {
        ctx.moveTo(i - offset, 0);
        ctx.lineTo(i - offset, 350);
    }
    ctx.stroke();
}

function draw() {
    drawBackground();
    
    if (gameState !== 'PLAYING' && particles.length === 0) return;

    // Draw Collectibles
    collectibles.forEach(c => {
        ctx.save();
        ctx.translate(c.x + c.size/2, c.y + c.size/2);
        ctx.rotate(c.angle);
        ctx.strokeStyle = '#f0f';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#f0f';
        ctx.strokeRect(-c.size/2, -c.size/2, c.size, c.size);
        ctx.restore();
    });

    // Draw Obstacles
    obstacles.forEach(ob => {
        ctx.fillStyle = '#ff0033';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff0033';
        ctx.fillRect(ob.x, ob.y, ob.width, ob.height);
        ctx.shadowBlur = 0;
    });

    if (gameState === 'PLAYING') {
        player.draw();
    }

    // Draw Particles
    particles.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
    });
    ctx.globalAlpha = 1.0;
    ctx.shadowBlur = 0;
}

function update() {
    if (gameState !== 'PLAYING') return;

    player.update();
    
    score += 0.1 * (gameSpeed / 5);
    gameSpeed += 0.001; // progressive difficulty
    
    document.getElementById('hud-score-val').innerText = Math.floor(score);
    document.getElementById('hud-cubes-val').innerText = dataCubesSession;

    // Obstacle logic
    if (frames % Math.max(60, Math.floor(120 - gameSpeed*5)) === 0) {
        spawnObstacle();
    }
    if (frames % 150 === 0 && Math.random() > 0.3) {
        spawnCollectible();
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
        let ob = obstacles[i];
        ob.x -= gameSpeed;
        
        // Collision
        if (player.x < ob.x + ob.width &&
            player.x + player.size > ob.x &&
            player.y < ob.y + ob.height &&
            player.y + player.size > ob.y) {
            gameOver();
        }
        
        if (ob.x + ob.width < 0) obstacles.splice(i, 1);
    }

    // Collectible logic
    for (let i = collectibles.length - 1; i >= 0; i--) {
        let c = collectibles[i];
        c.x -= gameSpeed;
        c.angle += 0.05;
        
        if (player.x < c.x + c.size &&
            player.x + player.size > c.x &&
            player.y < c.y + c.size &&
            player.y + player.size > c.y) {
            dataCubesSession++;
            createParticles(c.x + c.size/2, c.y + c.size/2, 10, '#f0f');
            collectibles.splice(i, 1);
        } else if (c.x + c.size < 0) {
            collectibles.splice(i, 1);
        }
    }

    // Particle logic
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        if (p.life <= 0) particles.splice(i, 1);
    }

    frames++;
}

function animate() {
    if (gameState === 'PLAYING' || particles.length > 0) {
        update();
        draw();
        animationId = requestAnimationFrame(animate);
    }
}

// Initial draw
drawBackground();
