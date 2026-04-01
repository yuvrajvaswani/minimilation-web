// Map system with obstacles
class Platform {
    constructor(x, y, width, height, moving = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.moving = moving;
        this.moveDir = moving ? 1 : 0;
        this.moveSpeed = 1.5;
        this.moveRange = 100;
        this.originalX = x;
    }

    update() {
        if (this.moving) {
            this.x += this.moveSpeed * this.moveDir;
            if (this.x - this.originalX > this.moveRange || this.x - this.originalX < -this.moveRange) {
                this.moveDir *= -1;
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }

    collidesWith(x, y, radius) {
        return x + radius > this.x &&
               x - radius < this.x + this.width &&
               y + radius > this.y &&
               y - radius < this.y + this.height;
    }
}

class Hazard {
    constructor(x, y, width, height, type = 'lava') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type; // 'lava', 'spikes', 'acid'
        this.damage = type === 'spikes' ? 50 : 15;
    }

    update() {}

    draw(ctx) {
        if (this.type === 'lava') {
            ctx.fillStyle = '#FF0000';
            ctx.globalAlpha = 0.7;
        } else if (this.type === 'spikes') {
            ctx.fillStyle = '#FFD700';
            ctx.globalAlpha = 1;
        } else if (this.type === 'acid') {
            ctx.fillStyle = '#00FF00';
            ctx.globalAlpha = 0.6;
        }

        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.globalAlpha = 1;
    }

    collidesWith(x, y, radius) {
        return x + radius > this.x &&
               x - radius < this.x + this.width &&
               y + radius > this.y &&
               y - radius < this.y + this.height;
    }
}

class WeaponPickup {
    constructor(x, y, weaponType) {
        this.x = x;
        this.y = y;
        this.weaponType = weaponType;
        this.radius = 8;
        this.bobbing = 0;
        this.bobSpeed = 0.05;
    }

    update() {
        this.bobbing += this.bobSpeed;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y + Math.sin(this.bobbing) * 8);
        ctx.rotate(this.bobbing);

        // Glow effect
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 10;

        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 2, 0, Math.PI * 2);
        ctx.fill();

        // Inner circle
        ctx.fillStyle = '#FFFF00';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Weapon type letter
        ctx.fillStyle = '#FF6600';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.weaponType[0], 0, 0);

        ctx.shadowBlur = 0;
        ctx.restore();
    }

    collidesWith(x, y, radius) {
        const bobOffset = Math.sin(this.bobbing) * 8;
        const dx = this.x - x;
        const dy = this.y + bobOffset - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        return dist < radius + this.radius;
    }
}

class GameMap {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.platforms = [];
        this.hazards = [];
        this.pickups = [];
        this.ground = null;

        this.generateMap();
    }

    generateMap() {
        // Ground
        this.ground = new Platform(0, this.height - 50, this.width, 50);

        // Platforms
        this.platforms.push(new Platform(100, this.height - 150, 150, 30));
        this.platforms.push(new Platform(400, this.height - 200, 150, 30, true));
        this.platforms.push(new Platform(700, this.height - 150, 150, 30));
        this.platforms.push(new Platform(950, this.height - 200, 150, 30));

        // Hazards
        this.hazards.push(new Hazard(250, this.height - 100, 80, 30, 'lava'));
        this.hazards.push(new Hazard(550, this.height - 150, 100, 30, 'spikes'));
        this.hazards.push(new Hazard(850, this.height - 100, 80, 30, 'acid'));

        // Weapon pickups
        const weaponSpawns = ['PISTOL', 'SNIPER', 'SHOTGUN', 'BURST'];
        const positions = [
            { x: 150, y: this.height - 200 },
            { x: 450, y: this.height - 250 },
            { x: 750, y: this.height - 200 },
            { x: 1000, y: this.height - 250 }
        ];

        positions.forEach((pos, i) => {
            this.pickups.push(new WeaponPickup(pos.x, pos.y, weaponSpawns[i]));
        });
    }

    update() {
        this.platforms.forEach(p => p.update());
        this.hazards.forEach(h => h.update());
        this.pickups.forEach(p => p.update());
    }

    draw(ctx) {
        // Ground
        this.ground.draw(ctx);

        // Platforms
        this.platforms.forEach(p => p.draw(ctx));

        // Hazards
        this.hazards.forEach(h => h.draw(ctx));

        // Pickups
        this.pickups.forEach(p => p.draw(ctx));
    }

    checkPlatformCollision(x, y, radius, vy) {
        const allPlatforms = [this.ground, ...this.platforms];
        for (let platform of allPlatforms) {
            if (platform.collidesWith(x, y, radius)) {
                // Only collide from top
                if (vy > 0 && y - radius < platform.y + platform.height / 2) {
                    return { colliding: true, platform };
                }
            }
        }
        return { colliding: false };
    }

    checkHazardCollision(x, y, radius) {
        for (let hazard of this.hazards) {
            if (hazard.collidesWith(x, y, radius)) {
                return { colliding: true, hazard };
            }
        }
        return { colliding: false };
    }

    checkWeaponPickup(x, y, radius) {
        for (let i = this.pickups.length - 1; i >= 0; i--) {
            if (this.pickups[i].collidesWith(x, y, radius)) {
                const weapon = this.pickups[i].weaponType;
                this.pickups.splice(i, 1);
                return weapon;
            }
        }
        return null;
    }
}
