// Animation system
class Animation {
    constructor(frames, frameDuration = 0.1) {
        this.frames = frames;
        this.frameDuration = frameDuration;
        this.currentFrame = 0;
        this.elapsedTime = 0;
        this.isPlaying = true;
        this.loop = true;
    }

    update(deltaTime) {
        if (!this.isPlaying) return;

        this.elapsedTime += deltaTime;
        if (this.elapsedTime >= this.frameDuration) {
            this.currentFrame++;
            this.elapsedTime = 0;

            if (this.currentFrame >= this.frames.length) {
                if (this.loop) {
                    this.currentFrame = 0;
                } else {
                    this.isPlaying = false;
                    this.currentFrame = this.frames.length - 1;
                }
            }
        }
    }

    getCurrentFrame() {
        return this.frames[this.currentFrame];
    }

    reset() {
        this.currentFrame = 0;
        this.elapsedTime = 0;
        this.isPlaying = true;
    }
}

class AnimationManager {
    constructor() {
        this.animations = new Map();
        this.currentAnimationName = 'idle';
        this.currentAnimation = null;
    }

    addAnimation(name, animation) {
        this.animations.set(name, animation);
    }

    play(name) {
        if (this.currentAnimationName !== name && this.animations.has(name)) {
            this.currentAnimationName = name;
            this.currentAnimation = this.animations.get(name);
            this.currentAnimation.reset();
        }
    }

    update(deltaTime) {
        if (this.currentAnimation) {
            this.currentAnimation.update(deltaTime);
        }
    }

    getCurrentFrame() {
        return this.currentAnimation ? this.currentAnimation.getCurrentFrame() : 0;
    }
}

// Create walk/run animation frames
function createWalkFrames() {
    return [0, 0.1, 0.2, 0.3, 0.4, 0.5];
}

function createRunFrames() {
    return [0, 0.15, 0.3, 0.45];
}

function createIdleFrames() {
    return [0];
}

function adjustHexColor(hex, amount) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    const out = (r << 16) | (g << 8) | b;
    return `#${out.toString(16).padStart(6, '0')}`;
}

function fillRoundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
}

// Enhanced player body drawing
function drawPlayerBody(ctx, x, y, angle, velocity, animation, isSliding, color, state = {}) {
    ctx.save();
    ctx.translate(x, y);

    const speed = Math.sqrt(velocity.vx ** 2 + velocity.vy ** 2);
    const facing = Math.cos(angle) >= 0 ? 1 : -1;
    const phase = state.stepPhase || (animation.getCurrentFrame ? animation.getCurrentFrame() * Math.PI * 2 : Date.now() * 0.01);
    const gait = Math.min(1, speed / 6);
    const bobOffsetY = Math.sin(phase * 2) * (1 + gait * 2);
    const lean = velocity.vx * 0.06;
    const shootKick = state.shootKick || 0;

    // Soft shadow under player
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 10 + gait * 3, 4 + gait, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs with upper/lower segments
    const hipY = 2 + bobOffsetY;
    const stride = Math.sin(phase) * (4 + gait * 7);
    const kneeLift = Math.cos(phase) * (1 + gait * 3);
    const legColor = adjustHexColor(color, -20);
    const bootColor = '#1d1d1d';

    function drawLeg(side, strideOffset) {
        const hipX = side * 3;
        const kneeX = hipX + strideOffset * 0.5;
        const kneeY = hipY + 5 - Math.abs(kneeLift) * 0.3;
        const footX = hipX + strideOffset;
        const footY = hipY + 11 + Math.abs(kneeLift) * 0.4;

        ctx.strokeStyle = legColor;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(footX, footY);
        ctx.stroke();

        ctx.strokeStyle = bootColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(footX - 2 * facing, footY);
        ctx.lineTo(footX + 3 * facing, footY + 0.8);
        ctx.stroke();
    }

    drawLeg(-1, -stride);
    drawLeg(1, stride);

    // Torso and chest plate
    ctx.save();
    ctx.rotate(lean * 0.4);
    const torsoMain = adjustHexColor(color, -8);
    const torsoHighlight = adjustHexColor(color, 18);
    ctx.fillStyle = torsoMain;
    fillRoundedRect(ctx, -7, -10 + bobOffsetY, 14, 15, 4);

    ctx.fillStyle = torsoHighlight;
    ctx.fillRect(-2, -8 + bobOffsetY, 4, 8);
    ctx.restore();

    // Head and visor
    const headY = -14 + bobOffsetY;
    ctx.fillStyle = '#F2C7A3';
    ctx.beginPath();
    ctx.arc(0, headY, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2d2d2d';
    fillRoundedRect(ctx, -4, headY - 2, 8, 4, 2);

    // Shoulder anchor
    const shoulderX = 0;
    const shoulderY = -3 + bobOffsetY;

    // Off-hand arm
    const armBackSwing = Math.sin(phase + Math.PI) * (0.2 + gait * 0.4);
    const backElbowX = -5 * facing;
    const backElbowY = shoulderY + 2;
    const backHandX = backElbowX - 2 * facing;
    const backHandY = backElbowY + 4 + armBackSwing * 3;

    ctx.strokeStyle = adjustHexColor(color, -14);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shoulderX - 2 * facing, shoulderY);
    ctx.lineTo(backElbowX, backElbowY);
    ctx.lineTo(backHandX, backHandY);
    ctx.stroke();

    // Main aiming arm with recoil
    const armLength = 12;
    const recoilX = -Math.cos(angle) * shootKick * 2.3;
    const recoilY = -Math.sin(angle) * shootKick * 2.3;
    const handX = Math.cos(angle) * armLength + recoilX;
    const handY = Math.sin(angle) * armLength - 2 + bobOffsetY + recoilY;

    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(shoulderX + 2 * facing, shoulderY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Weapon body
    const gunLength = 23;
    const stockLength = 9;
    const muzzleX = Math.cos(angle) * gunLength + recoilX;
    const muzzleY = Math.sin(angle) * gunLength + bobOffsetY + recoilY;

    ctx.strokeStyle = '#222';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-Math.cos(angle) * stockLength * 0.4, -Math.sin(angle) * stockLength * 0.4 + bobOffsetY);
    ctx.lineTo(muzzleX, muzzleY);
    ctx.stroke();

    // Barrel accent
    ctx.strokeStyle = '#6f6f6f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 6 + recoilX, Math.sin(angle) * 6 + bobOffsetY + recoilY);
    ctx.lineTo(Math.cos(angle) * 18 + recoilX, Math.sin(angle) * 18 + bobOffsetY + recoilY);
    ctx.stroke();

    // Muzzle cap
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(muzzleX, muzzleY, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Jetpack flame when boosting
    if (state.isJetpackActive) {
        const flameSize = 6 + Math.sin(Date.now() * 0.04) * 2;
        const grad = ctx.createLinearGradient(0, 4 + bobOffsetY, 0, 14 + bobOffsetY + flameSize);
        grad.addColorStop(0, 'rgba(255,255,180,0.9)');
        grad.addColorStop(0.5, 'rgba(255,140,0,0.85)');
        grad.addColorStop(1, 'rgba(255,60,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-2, 4 + bobOffsetY);
        ctx.lineTo(2, 4 + bobOffsetY);
        ctx.lineTo(0, 12 + bobOffsetY + flameSize);
        ctx.closePath();
        ctx.fill();
    }

    // Slide spark aura
    if (isSliding) {
        ctx.strokeStyle = 'rgba(255, 190, 80, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 1 + bobOffsetY, 13, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.restore();
}
