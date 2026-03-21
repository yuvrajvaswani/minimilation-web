// Particle system for effects
class Particle {
    constructor(x, y, vx, vy, color, lifetime = 0.3) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.lifetime = lifetime;
        this.age = 0;
        this.size = 4;
    }

    update(deltaTime) {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.2; // gravity
        this.age += deltaTime;
        return this.age < this.lifetime;
    }

    draw(ctx) {
        const alpha = 1 - (this.age / this.lifetime);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

class ParticleManager {
    constructor() {
        this.particles = [];
    }

    createMuzzleFlash(x, y, angle) {
        const speed = 4;
        for (let i = 0; i < 8; i++) {
            const particleAngle = angle + (Math.random() - 0.5) * 0.8;
            const vx = Math.cos(particleAngle) * speed;
            const vy = Math.sin(particleAngle) * speed;
            const particle = new Particle(x, y, vx, vy, '#FFA500', 0.15);
            this.particles.push(particle);
        }
    }

    createBloodSpray(x, y, angle) {
        for (let i = 0; i < 5; i++) {
            const particleAngle = angle + (Math.random() - 0.5) * 1;
            const speed = Math.random() * 3 + 2;
            const vx = Math.cos(particleAngle) * speed;
            const vy = Math.sin(particleAngle) * speed;
            const particle = new Particle(x, y, vx, vy, '#FF0000', 0.5);
            this.particles.push(particle);
        }
    }

    createExplosion(x, y, count = 12) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = Math.random() * 5 + 3;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const colors = ['#FF6600', '#FFAA00', '#FF0000'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const particle = new Particle(x, y, vx, vy, color, 0.4);
            this.particles.push(particle);
        }
    }

    update(deltaTime) {
        this.particles = this.particles.filter(p => p.update(deltaTime));
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }

    clear() {
        this.particles = [];
    }
}
