// Main game loop
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
const game = {
    canvas: canvas,
    ctx: ctx,
    width: 1200,
    height: 800,
    players: [],
    enemies: [],
    bulletManager: new BulletManager(),
    particleManager: new ParticleManager(),
    map: new GameMap(1200, 800),
    running: true,
    paused: false,
    matchTime: 0,
    matchDuration: 300, // 5 minutes
    keysPressed: {},
    mouseX: 0,
    mouseY: 0,
    screenShakeX: 0,
    screenShakeY: 0,
    screenShakeAmount: 0
};

// Input configs for 4 players
const inputConfigs = [
    {
        moveLeft: 'a',
        moveRight: 'd',
        jump: ' ',
        jetpack: 'w',
        reload: 'r',
        slide: 'Shift'
    },
    {
        moveLeft: 'ArrowLeft',
        moveRight: 'ArrowRight',
        jump: 'ArrowUp',
        jetpack: 'ArrowDown',
        reload: 'r',
        slide: 'Control'
    },
    {
        moveLeft: 't',
        moveRight: 'h',
        jump: 'g',
        jetpack: 'f',
        reload: 'r',
        slide: ' '
    },
    {
        moveLeft: 'i',
        moveRight: 'l',
        jump: 'k',
        jetpack: 'j',
        reload: 'r',
        slide: 'Enter'
    }
];

// Initialize game
function initGame() {
    // Create players
    game.players = [
        new Player(150, 200, 1, inputConfigs[0]),
        new Player(350, 200, 2, inputConfigs[1]),
        new Player(550, 200, 3, inputConfigs[2]),
        new Player(750, 200, 4, inputConfigs[3])
    ];

    // Create enemy bots
    game.enemies = [
        new Enemy(900, 200),
        new Enemy(950, 250)
    ];

    game.enemies.forEach(enemy => {
        enemy.difficulty = 0.7 + Math.random() * 0.6; // 0.7 to 1.3
    });
}

// Input handling
window.addEventListener('keydown', (e) => {
    game.keysPressed[e.key] = true;

    // Pause
    if (e.key === 'Escape') {
        game.paused = !game.paused;
    }
});

window.addEventListener('keyup', (e) => {
    game.keysPressed[e.key] = false;
});

window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    game.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    game.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
});

window.addEventListener('click', (e) => {
    // All players shoot
    game.players.forEach(player => {
        if (!player.isDead) {
            player.shoot(game.mouseX, game.mouseY, game.bulletManager, game.particleManager);
        }
    });
});

// Update game
function update(deltaTime) {
    if (game.paused) return;

    game.matchTime += deltaTime / 1000;

    // Update map
    game.map.update();

    // Update players
    game.players.forEach((player, index) => {
        player.handleInput(game.keysPressed);
        player.update(deltaTime / 1000, game.map);
    });

    // Update enemies
    game.enemies.forEach((enemy, index) => {
        enemy.update(deltaTime / 1000, game.players, game.map, game.bulletManager, game.particleManager);
    });

    // Update bullets and particles
    game.bulletManager.update(deltaTime / 1000);
    game.particleManager.update(deltaTime / 1000);

    // Check collisions between bullets and players
    game.players.forEach(player => {
        if (!player.isDead) {
            const hits = game.bulletManager.getCollisions(player.x, player.y, player.radius);
            hits.forEach(bullet => {
                player.takeDamage(bullet.damage);
                game.particleManager.createBloodSpray(player.x, player.y, bullet.angle);
            });
        }
    });

    // Check collisions between bullets and enemies
    game.enemies.forEach(enemy => {
        if (!enemy.isDead) {
            const hits = game.bulletManager.getCollisions(enemy.x, enemy.y, enemy.radius);
            hits.forEach(bullet => {
                enemy.takeDamage(bullet.damage);
                game.particleManager.createBloodSpray(enemy.x, enemy.y, bullet.angle);

                // Award kill if enemy dies
                if (enemy.isDead) {
                    game.players.forEach(player => {
                        const dx = player.x - bullet.x;
                        const dy = player.y - bullet.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < 50) {
                            player.addKill();
                        }
                    });
                }
            });
        }
    });

    // Remove dead enemies
    game.enemies = game.enemies.filter(enemy => {
        if (enemy.isDead && enemy.deathTime > 2) {
            // Respawn
            return Math.random() > 0.5; // 50% chance to respawn
        }
        return !enemy.isDead || enemy.deathTime < 2;
    });

    // Spawn new enemies if needed
    while (game.enemies.length < 2) {
        const spawnX = Math.random() > 0.5 ? 100 : game.width - 100;
        const spawnY = 200;
        const newEnemy = new Enemy(spawnX, spawnY);
        newEnemy.difficulty = 0.7 + Math.random() * 0.6;
        game.enemies.push(newEnemy);
    }

    // Update UI
    updateUI();
}

// Render game
function render() {
    // Clear canvas
    ctx.fillStyle = 'rgba(135, 206, 235, 1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Apply screen shake
    if (game.screenShakeAmount > 0) {
        game.screenShakeX = (Math.random() - 0.5) * game.screenShakeAmount;
        game.screenShakeY = (Math.random() - 0.5) * game.screenShakeAmount;
        game.screenShakeAmount *= 0.9;
    }

    ctx.save();
    ctx.translate(game.screenShakeX, game.screenShakeY);

    // Draw map
    game.map.draw(ctx);

    // Draw bullets
    game.bulletManager.draw(ctx, canvas.width, canvas.height);

    // Draw particles
    game.particleManager.draw(ctx);

    // Draw enemies
    game.enemies.forEach(enemy => enemy.draw(ctx));

    // Draw players
    game.players.forEach(player => player.draw(ctx));

    ctx.restore();

    // Draw UI
    if (game.paused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }

    // Match info
    const minutes = Math.floor(game.matchTime / 60);
    const seconds = Math.floor(game.matchTime % 60);
    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`Time: ${minutes}:${seconds.toString().padStart(2, '0')}`, canvas.width / 2, 30);
}

// Update UI
function updateUI() {
    game.players.forEach((player, index) => {
        const playerNum = index + 1;
        document.getElementById(`p${playerNum}-health`).textContent = Math.max(0, Math.floor(player.health));
        document.getElementById(`p${playerNum}-hp`).style.width = (Math.max(0, player.health) / player.maxHealth * 100) + '%';
        document.getElementById(`p${playerNum}-weapon`).textContent = player.weapon.stats.name;
        document.getElementById(`p${playerNum}-ammo`).textContent = player.weapon.ammo;
        document.getElementById(`p${playerNum}-ammo-bar`).style.width = (player.weapon.ammo / player.weapon.maxAmmo * 100) + '%';
        document.getElementById(`p${playerNum}-kills`).textContent = player.kills;
        document.getElementById(`p${playerNum}-streak`).textContent = player.killStreak;
    });
}

// Game loop
let lastTime = Date.now();
function gameLoop() {
    const now = Date.now();
    const deltaTime = now - lastTime;
    lastTime = now;

    update(deltaTime);
    render();

    requestAnimationFrame(gameLoop);
}

// Start game
initGame();
gameLoop();
