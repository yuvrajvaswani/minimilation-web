// Player class
class Player {
    constructor(x, y, playerNumber, inputConfig) {
        this.x = x;
        this.y = y;
        this.playerNumber = playerNumber;
        this.inputConfig = inputConfig;
        this.radius = 12;

        // Health
        this.maxHealth = 100;
        this.health = this.maxHealth;
        this.isDead = false;
        this.deathTime = 0;
        this.respawnTime = 3;

        // Movement
        this.vx = 0;
        this.vy = 0;
        this.moveSpeed = 4;
        this.jumpPower = 12;
        this.gravity = 0.5;
        this.maxFallSpeed = 15;
        this.isJumping = false;
        this.canDoubleJump = true;
        this.isSliding = false;
        this.slideSpeed = 8;
        this.slideTime = 0;

        // Jetpack
        this.jetpackFuel = 100;
        this.maxJetpackFuel = 100;
        this.jetpackThrust = 0.3;
        this.jetpackConsumption = 30;

        // Combat
        this.weapon = new Weapon('AR');
        this.color = this.getPlayerColor(playerNumber);
        this.aimAngle = 0;
        this.mouseX = 0;
        this.mouseY = 0;

        // Stats
        this.kills = 0;
        this.deaths = 0;
        this.killStreak = 0;
        this.xp = 0;

        // Input
        this.input = {
            moveLeft: false,
            moveRight: false,
            jump: false,
            jetpack: false,
            shoot: false,
            reload: false,
            slide: false
        };

        // Visuals
        this.screenShake = 0;
    }

    getPlayerColor(playerNumber) {
        const colors = ['#0066FF', '#FF0000', '#00FF00', '#FFFF00'];
        return colors[playerNumber - 1] || '#0066FF';
    }

    handleInput(keysPressed) {
        this.input.moveLeft = keysPressed[this.inputConfig.moveLeft];
        this.input.moveRight = keysPressed[this.inputConfig.moveRight];
        this.input.jump = keysPressed[this.inputConfig.jump];
        this.input.jetpack = keysPressed[this.inputConfig.jetpack];
        this.input.reload = keysPressed[this.inputConfig.reload];
        this.input.slide = keysPressed[this.inputConfig.slide];

        // Weapon switching
        const weaponKeys = ['1', '2', '3', '4'];
        const weapons = ['PISTOL', 'AR', 'SNIPER', 'SHOTGUN'];
        weaponKeys.forEach((key, i) => {
            if (keysPressed[key]) {
                this.weapon = new Weapon(weapons[i]);
            }
        });

        // Reload
        if (this.input.reload) {
            this.weapon.reload();
        }
    }

    update(deltaTime, gameMap) {
        if (this.isDead) {
            this.deathTime += deltaTime;
            if (this.deathTime >= this.respawnTime) {
                this.respawn();
            }
            return;
        }

        // Horizontal movement
        this.vx = 0;
        if (this.input.moveLeft) this.vx = -this.moveSpeed;
        if (this.input.moveRight) this.vx = this.moveSpeed;

        // Sliding
        if (this.input.slide && !this.isSliding) {
            this.isSliding = true;
            this.slideTime = 0.3;
            this.vx = this.input.moveRight ? this.slideSpeed : -this.slideSpeed;
        }

        if (this.isSliding) {
            this.slideTime -= deltaTime;
            if (this.slideTime <= 0) {
                this.isSliding = false;
            }
        }

        // Jumping
        if (this.input.jump && !this.isJumping) {
            this.vy = -this.jumpPower;
            this.isJumping = true;
            this.canDoubleJump = true;
        } else if (this.input.jump && this.canDoubleJump && this.isJumping) {
            this.vy = -this.jumpPower;
            this.canDoubleJump = false;
        }

        // Jetpack
        if (this.input.jetpack && this.jetpackFuel > 0) {
            this.vy = Math.max(this.vy - this.jetpackThrust, -8);
            this.jetpackFuel -= this.jetpackConsumption * deltaTime / 1000;
            if (this.jetpackFuel < 0) this.jetpackFuel = 0;
        } else {
            this.jetpackFuel = Math.min(this.jetpackFuel + 15 * deltaTime / 1000, this.maxJetpackFuel);
        }

        // Gravity
        this.vy += this.gravity;
        if (this.vy > this.maxFallSpeed) this.vy = this.maxFallSpeed;

        // Update position
        this.x += this.vx;
        this.y += this.vy;

        // Platform collision
        const platformCheck = gameMap.checkPlatformCollision(this.x, this.y, this.radius, this.vy);
        if (platformCheck.colliding) {
            this.y = platformCheck.platform.y - this.radius;
            this.vy = 0;
            this.isJumping = false;
        }

        // Hazard collision
        const hazardCheck = gameMap.checkHazardCollision(this.x, this.y, this.radius);
        if (hazardCheck.colliding) {
            this.takeDamage(hazardCheck.hazard.damage);
        }

        // Weapon pickup
        const pickedWeapon = gameMap.checkWeaponPickup(this.x, this.y, this.radius);
        if (pickedWeapon) {
            this.weapon = new Weapon(pickedWeapon);
        }

        // Boundary collision
        if (this.x - this.radius < 0) this.x = this.radius;
        if (this.x + this.radius > gameMap.width) this.x = gameMap.width - this.radius;
        if (this.y > gameMap.height) this.die();

        // Weapon update
        this.weapon.update(deltaTime / 1000);

        // Screen shake
        this.screenShake = Math.max(0, this.screenShake - deltaTime / 1000);
    }

    shoot(mouseX, mouseY, bulletManager, particleManager) {
        this.aimAngle = Math.atan2(mouseY - this.y, mouseX - this.x);

        if (this.weapon.canFire()) {
            this.weapon.fire();
            bulletManager.fire(this.x, this.y, this.aimAngle, this.weapon);

            // Muzzle flash effect
            const flashX = this.x + Math.cos(this.aimAngle) * 20;
            const flashY = this.y + Math.sin(this.aimAngle) * 20;
            particleManager.createMuzzleFlash(flashX, flashY, this.aimAngle);

            // Screen shake
            this.screenShake = 0.05;
        }
    }

    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.die();
        }
    }

    heal(amount) {
        this.health = Math.min(this.health + amount, this.maxHealth);
    }

    die() {
        this.isDead = true;
        this.deathTime = 0;
        this.deaths++;
        this.killStreak = 0;
    }

    respawn() {
        this.isDead = false;
        this.health = this.maxHealth;
        this.x = 100 + Math.random() * 1000;
        this.y = 200;
        this.vx = 0;
        this.vy = 0;
    }

    addKill() {
        this.kills++;
        this.killStreak++;
        this.xp += 10;
    }

    draw(ctx) {
        if (this.isDead) {
            ctx.globalAlpha = 0.3;
        }

        // Draw body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw head
        ctx.fillStyle = '#FFDBAC';
        ctx.beginPath();
        ctx.arc(this.x, this.y - 8, 6, 0, Math.PI * 2);
        ctx.fill();

        // Draw gun
        const gunLength = 18;
        const gunX = this.x + Math.cos(this.aimAngle) * gunLength;
        const gunY = this.y + Math.sin(this.aimAngle) * gunLength;

        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(gunX, gunY);
        ctx.stroke();

        // Gun muzzle
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(gunX, gunY, 3, 0, Math.PI * 2);
        ctx.fill();

        // Health bar
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(this.x - this.radius, this.y - this.radius - 15, this.radius * 2, 4);

        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(this.x - this.radius, this.y - this.radius - 15, this.radius * 2 * healthPercent, 4);

        // Slide indicator
        if (this.isSliding) {
            ctx.strokeStyle = '#FFA500';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 3, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Name
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`P${this.playerNumber}`, this.x, this.y + this.radius + 12);

        ctx.globalAlpha = 1;
    }
}
