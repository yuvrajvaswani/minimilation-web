// Object Pooling System
class ObjectPool {
    constructor(ObjectClass, initialSize = 100) {
        this.ObjectClass = ObjectClass;
        this.available = [];
        this.inUse = new Set();

        // Pre-allocate objects
        for (let i = 0; i < initialSize; i++) {
            this.available.push(new ObjectClass());
        }
    }

    get() {
        let obj;
        if (this.available.length > 0) {
            obj = this.available.pop();
        } else {
            obj = new this.ObjectClass();
        }
        this.inUse.add(obj);
        return obj;
    }

    return(obj) {
        if (this.inUse.has(obj)) {
            this.inUse.delete(obj);
            if (obj.reset) {
                obj.reset();
            }
            this.available.push(obj);
        }
    }

    clear() {
        this.inUse.forEach(obj => this.return(obj));
    }

    getStats() {
        return {
            available: this.available.length,
            inUse: this.inUse.size,
            total: this.available.length + this.inUse.size
        };
    }
}

// Object Pool Manager
class PoolManager {
    constructor() {
        this.pools = new Map();
    }

    createPool(name, ObjectClass, size) {
        this.pools.set(name, new ObjectPool(ObjectClass, size));
    }

    get(poolName) {
        const pool = this.pools.get(poolName);
        return pool ? pool.get() : null;
    }

    return(poolName, obj) {
        const pool = this.pools.get(poolName);
        if (pool) pool.return(obj);
    }

    getAllStats() {
        const stats = {};
        this.pools.forEach((pool, name) => {
            stats[name] = pool.getStats();
        });
        return stats;
    }

    clear() {
        this.pools.forEach(pool => pool.clear());
    }
}

// FPS Counter / Performance Monitor
class PerformanceMonitor {
    constructor() {
        this.frames = 0;
        this.lastTime = Date.now();
        this.fps = 60;
        this.deltaTime = 0;
        this.samples = [];
        this.maxSamples = 60;
    }

    update() {
        const now = Date.now();
        this.deltaTime = now - this.lastTime;
        this.lastTime = now;
        this.frames++;

        this.samples.push(this.deltaTime);
        if (this.samples.length > this.maxSamples) {
            this.samples.shift();
        }

        if (this.frames % 10 === 0) {
            this.fps = Math.round(1000 / (this.samples.reduce((a, b) => a + b) / this.samples.length));
        }
    }

    getFPS() {
        return this.fps;
    }

    getDeltaTime() {
        return this.deltaTime;
    }

    getAverageFrameTime() {
        return this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    }

    draw(ctx, x, y) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(x, y, 120, 58);

        ctx.fillStyle = '#00FF00';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`FPS: ${this.fps}`, x + 5, y + 15);
        ctx.fillText(`Frame: ${this.getDeltaTime().toFixed(2)}ms`, x + 5, y + 30);
        ctx.fillText(`Avg: ${this.getAverageFrameTime().toFixed(2)}ms`, x + 5, y + 45);
    }
}
