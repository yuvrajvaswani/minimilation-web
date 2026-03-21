// Bullet system
class Bullet {
    constructor(x, y, angle, damage, speed, spread = 0) {
        this.x = x;
        this.y = y;
        this.angle = angle + (Math.random() - 0.5) * (spread * Math.PI / 180);
        this.damage = damage;
        this.speed = speed;
        this.vx = Math.cos(this.angle) * speed;
        this.vy = Math.sin(this.angle) * speed;
        this.radius = 3;
        this.lifetime = 5;
        this.age = 0;
        this.trail = [];
        this.maxTrailLength = 5;
    }

    update(deltaTime) {
        this.x += this.vx;
        this.y += this.vy;
        this.age += deltaTime;

        // Trail for visual effect
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }

        return this.age < this.lifetime;
    }

    draw(ctx) {
        // Draw trail
        ctx.strokeStyle = 'rgba(255, 200, 0, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        this.trail.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
        });
        ctx.stroke();

        // Draw bullet
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    isOffScreen(width, height) {
        return this.x < -20 || this.x > width + 20 || 
               this.y < -20 || this.y > height + 20;
    }
}

class BulletManager {
    constructor() {
        this.bullets = [];
    }

    fire(x, y, angle, weapon) {
        const bulletCount = weapon.stats.pellets || 1;
        const damage = weapon.stats.damage;
        const speed = weapon.stats.bulletSpeed;
        const spread = weapon.stats.spread;

        for (let i = 0; i < bulletCount; i++) {
            const bullet = new Bullet(x, y, angle, damage, speed, spread);
            this.bullets.push(bullet);
        }
    }

    update(deltaTime) {
        this.bullets = this.bullets.filter(bullet => bullet.update(deltaTime));
    }

    draw(ctx, width, height) {
        this.bullets.forEach(bullet => {
            if (!bullet.isOffScreen(width, height)) {
                bullet.draw(ctx);
            }
        });
    }

    getCollisions(x, y, radius) {
        const hits = [];
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            const dx = bullet.x - x;
            const dy = bullet.y - y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < radius + bullet.radius) {
                hits.push(bullet);
                this.bullets.splice(i, 1);
            }
        }
        return hits;
    }

    clear() {
        this.bullets = [];
    }
}
