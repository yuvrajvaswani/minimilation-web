// Weapon system
const WEAPONS = {
    PISTOL: {
        name: 'Pistol',
        damage: 25,
        fireRate: 0.3,
        bulletSpeed: 8,
        spread: 2,
        recoil: 3,
        ammoCapacity: 15,
        reloadTime: 0.8,
        headShotMultiplier: 2.5
    },
    AR: {
        name: 'AR',
        damage: 18,
        fireRate: 0.1,
        bulletSpeed: 10,
        spread: 5,
        recoil: 2,
        ammoCapacity: 30,
        reloadTime: 1.5,
        headShotMultiplier: 2
    },
    SNIPER: {
        name: 'Sniper',
        damage: 90,
        fireRate: 0.8,
        bulletSpeed: 20,
        spread: 0.5,
        recoil: 8,
        ammoCapacity: 8,
        reloadTime: 2,
        headShotMultiplier: 3
    },
    SHOTGUN: {
        name: 'Shotgun',
        damage: 60,
        fireRate: 0.5,
        bulletSpeed: 6,
        spread: 20,
        pellets: 6,
        recoil: 15,
        ammoCapacity: 8,
        reloadTime: 1.8,
        headShotMultiplier: 2.5
    },
    BURST: {
        name: 'Burst',
        damage: 20,
        fireRate: 0.05,
        bulletSpeed: 10,
        spread: 4,
        recoil: 3,
        ammoCapacity: 45,
        reloadTime: 1.5,
        headShotMultiplier: 1.8,
        burstCount: 3
    }
};

class Weapon {
    constructor(weaponType) {
        this.type = weaponType;
        this.stats = WEAPONS[weaponType];
        this.ammo = this.stats.ammoCapacity;
        this.maxAmmo = this.stats.ammoCapacity;
        this.reloadProgress = 0;
        this.isReloading = false;
        this.lastFireTime = 0;
        this.recoilX = 0;
        this.recoilY = 0;
    }

    canFire() {
        const now = Date.now() / 1000;
        return !this.isReloading && this.ammo > 0 && 
               (now - this.lastFireTime) >= this.stats.fireRate;
    }

    fire() {
        if (this.canFire()) {
            this.ammo--;
            this.lastFireTime = Date.now() / 1000;
            this.applyRecoil();
            
            if (this.ammo === 0 && this.maxAmmo > this.ammo) {
                this.startReload();
            }
            return true;
        }
        return false;
    }

    applyRecoil() {
        this.recoilX = (Math.random() - 0.5) * this.stats.recoil;
        this.recoilY = (Math.random() - 0.5) * this.stats.recoil;
    }

    startReload() {
        this.isReloading = true;
        this.reloadProgress = 0;
    }

    update(deltaTime) {
        if (this.isReloading) {
            this.reloadProgress += deltaTime / this.stats.reloadTime;
            if (this.reloadProgress >= 1) {
                this.finishReload();
            }
        }

        // Reduce recoil
        this.recoilX *= 0.85;
        this.recoilY *= 0.85;
    }

    finishReload() {
        this.isReloading = false;
        this.ammo = this.maxAmmo;
        this.reloadProgress = 0;
    }

    reload() {
        if (!this.isReloading && this.ammo < this.maxAmmo) {
            this.startReload();
        }
    }

    switch(weaponType) {
        return new Weapon(weaponType);
    }
}
