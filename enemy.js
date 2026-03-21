// Enemy AI
class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 12;

        // Health
        this.maxHealth = 80;
        this.health = this.maxHealth;
        this.isDead = false;
        this.deathTime = 0;

        // Movement
        this.vx = 0;
        this.vy = 0;
        this.moveSpeed = 3.5;
        this.jumpPower = 12;
        this.gravity = 0.5;
        this.maxFallSpeed = 15;
        this.isJumping = false;
        this.moveDirection = 1;

        // Combat
        this.weapon = new Weapon('AR');
        this.aimAngle = 0;
        this.targetPlayer = null;
        this.detectionRange = 400;
        this.shootRange = 350;
        this.lastShootTime = 0;

        // AI behavior
        this.state = 'patrol'; // patrol, chase, cover, shoot
        this.stateTimer = 0;
        this.switchStateTime = 3;
        this.takesCover = Math.random() > 0.5;
        this.difficulty = 1; // 0.5 to 2
    }

    update(deltaTime, players, gameMap, bulletManager, particleManager) {
        if (this.isDead) {
            this.deathTime += deltaTime;
            return;
        }

        // Find target player
        this.targetPlayer = this.findNearestPlayer(players);

        // AI decision making
        this.updateAI(deltaTime);

        // Movement
        if (this.state === 'patrol') {
            this.vx = this.moveSpeed * this.moveDirection;
        } else if (this.state === 'chase' && this.targetPlayer) {
            const dx = this.targetPlayer.x - this.x;
            this.vx = Math.sign(dx) * this.moveSpeed;
            this.moveDirection = Math.sign(dx);
        } else if (this.state === 'cover' && this.targetPlayer) {
            const dx = this.targetPlayer.x - this.x;
            if (Math.abs(dx) > 100) {
                this.vx = Math.sign(dx) * (this.moveSpeed * 0.7);
            } else {
                this.vx = 0;
            }
        }

        // Jumping
        if (this.state === 'chase' && Math.random() < 0.02) {
            this.vy = -this.jumpPower;
            this.isJumping = true;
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

        // Boundary
        if (this.x - this.radius < 0 || this.x + this.radius > gameMap.width) {
            this.moveDirection *= -1;
        }
        if (this.x - this.radius < 0) this.x = this.radius;
        if (this.x + this.radius > gameMap.width) this.x = gameMap.width - this.radius;

        // Weapon update
        this.weapon.update(deltaTime / 1000);

        // Shooting
        if ((this.state === 'shoot' || this.state === 'chase') && this.targetPlayer) {
            this.shootAtPlayer(bulletManager, particleManager);
        }
    }

    findNearestPlayer(players) {
        let nearest = null;
        let nearestDist = Infinity;

        players.forEach(player => {
            if (!player.isDead) {
                const dx = player.x - this.x;
                const dy = player.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < nearestDist) {
                    nearestDist = dist;
                    nearest = player;
                }
            }
        });

        return nearest;
    }

    updateAI(deltaTime) {
        this.stateTimer += deltaTime;

        if (this.targetPlayer) {
            const dx = this.targetPlayer.x - this.x;
            const dy = this.targetPlayer.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < this.shootRange) {
                this.state = this.takesCover ? 'cover' : 'shoot';
            } else if (dist < this.detectionRange) {
                this.state = 'chase';
            } else {
                this.state = 'patrol';
            }
        } else {
            this.state = 'patrol';
        }

        // Switch state periodically
        if (this.stateTimer > this.switchStateTime) {
            this.stateTimer = 0;
            this.switchStateTime = 2 + Math.random() * 2;
        }
    }

    shootAtPlayer(bulletManager, particleManager) {
        if (!this.targetPlayer) return;

        const dx = this.targetPlayer.x - this.x;
        const dy = this.targetPlayer.y - this.y;
        this.aimAngle = Math.atan2(dy, dx);

        // Add inaccuracy
        const inaccuracy = (1 - this.difficulty) * 0.3;
        const aimAngle = this.aimAngle + (Math.random() - 0.5) * inaccuracy;

        if (this.weapon.canFire()) {
            this.weapon.fire();
            bulletManager.fire(this.x, this.y, aimAngle, this.weapon);

            const flashX = this.x + Math.cos(aimAngle) * 20;
            const flashY = this.y + Math.sin(aimAngle) * 20;
            particleManager.createMuzzleFlash(flashX, flashY, aimAngle);
        }
    }

    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        this.isDead = true;
        this.deathTime = 0;
    }

    draw(ctx) {
        if (this.isDead && this.deathTime > 1) return;

        ctx.globalAlpha = this.isDead ? 0.3 : 1;

        // Draw body
        ctx.fillStyle = '#CC0000';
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

        // AI indicator
        ctx.fillStyle = '#FFF';
        ctx.font = '9px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('BOT', this.x, this.y + this.radius + 12);

        ctx.globalAlpha = 1;
    }
}
