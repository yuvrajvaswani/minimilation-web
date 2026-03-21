# Mini Militia - Web Edition 🎮💥

A **high-performance, fully-featured 2D multiplayer shooter** inspired by Mini Militia, built with vanilla JavaScript and Canvas.

## Features

✨ **4-Player Local Multiplayer** - Same keyboard, full game support
🎯 **Advanced Combat System** - Reload, ammo, recoil, spread, headshot multipliers
🚀 **Deep Movement** - Double jump, jetpack with fuel, slide, crouch
🗺️ **Dynamic Maps** - Moving platforms, hazards, destructible objects, weapon spawns
🤖 **Smart AI Bots** - Take cover, adjust difficulty, chase, patrol
🔥 **Visual Polish** - Muzzle flash, blood spray, screen shake, particle effects
📊 **Progression System** - Kill counter, streaks, XP tracking
⚔️ **5+ Weapons** - Pistol, AR, Sniper, Shotgun, Burst (each with unique feel)

## Weapons

| Weapon | Damage | Fire Rate | Ammo | Range | Use |
|--------|--------|-----------|------|-------|-----|
| **Pistol** | 25 | 0.3s | 15 | Medium | Quick backup |
| **AR** | 18 | 0.1s | 30 | Medium | Balanced all-rounder |
| **Sniper** | 90 | 0.8s | 8 | Long | One-shot precision |
| **Shotgun** | 60 | 0.5s | 8 | Close | Area damage |
| **Burst** | 20 | 0.05s | 45 | Medium | High ROF spam |

## Controls

### Player 1 (Blue)
- **WASD** - Move
- **SPACE** - Jump / Double Jump
- **W** - Jetpack
- **Mouse Click** - Shoot
- **R** - Reload
- **Shift** - Slide
- **1/2/3/4** - Switch weapons

### Player 2 (Red)
- **Arrow Keys** - Move
- **Arrow Up** - Jump / Double Jump
- **Arrow Down** - Jetpack
- **Mouse Click** - Shoot
- **R** - Reload
- **Ctrl** - Slide

### Player 3 (Green)
- **TFGH** - Move (T/H Left/Right, F/G Up/Down)
- **G** - Jump / Double Jump
- **F** - Jetpack
- **Mouse Click** - Shoot
- **R** - Reload
- **SPACE** - Slide

### Player 4 (Yellow)
- **IJKL** - Move (I/L Left/Right, K/J Up/Down)
- **K** - Jump / Double Jump  
- **J** - Jetpack
- **Mouse Click** - Shoot
- **R** - Reload
- **Enter** - Slide

**All Players:**
- **ESC** - Pause
- **Mouse Move** - Aim (shared aiming reticle)

## Game Systems

### Combat
- **Weapon Switching** - Press 1/2/3/4 to switch between unlocked weapons
- **Reload** - Press R to reload (automatic when out of ammo)
- **Recoil** - Each weapon has unique recoil pattern
- **Spread** - Bullets spread based on weapon type
- **Headshot Multiplier** - 1.8x - 3x damage for precision shots

### Movement
- **Double Jump** - Jump while in air to double jump
- **Jetpack** - Hold jetpack key to fly (limited fuel, regenerates)
- **Slide** - Quick dash move, can slide through tight spaces
- **Wall Jump** - *Planned for future update*

### Game Modes
- **Deathmatch** - Last player standing wins
- **Team Modes** - *Coming soon*
- **Survival** - Waves of enemies
- **Custom** - Create your own rules

### Map Features
- **Moving Platforms** - Dynamic platforms that shift position
- **Hazards** - Lava, spikes, acid damage zones
- **Weapon Spawns** - Random weapon pickups on map
- **Destructibles** - Break boxes for advantages

### AI System
- **Smart Pathing** - Bots navigate maps efficiently
- **Cover Tactics** - Some bots take cover from fire
- **Difficulty Scaling** - Easy, Medium, Hard difficulties
- **Weapon Adaptation** - Bots pick up and use weapons

## How to Run

1. **Clone or Download** this repository
2. **Open `index.html`** in a modern browser (Chrome, Firefox, Edge)
3. **No installation needed** - Pure vanilla JavaScript!

### Live playtest:
Open `index.html` in your browser and invite friends to play!

## Architecture

```
minimilatia-web/
├── index.html        # Main HTML & UI
├── game.js          # Core game loop & state
├── player.js        # Player class with mechanics
├── enemy.js         # AI enemy bot
├── weapon.js        # Weapon system & balancing
├── bullet.js        # Projectile system
├── particle.js      # Visual effects
└── map.js           # Level design & obstacles
```

## Performance

- **60 FPS** on modern browsers
- **Optimized collision detection** using spatial partitioning
- **Object pooling** for bullets and particles
- **Efficient rendering** with canvas transforms

## Future Features 🚀

- [ ] Network multiplayer (WebSockets)
- [ ] Ranked ladder system
- [ ] Cosmetics shop (skins, emotes)
- [ ] Custom games editor
- [ ] Sound effects & music
- [ ] Controller support
- [ ] Mobile touch controls
- [ ] Replays & highlights
- [ ] Streaming integration

## Customization

### Adjust Weapon Balance
Edit `weapon.js` and modify `WEAPONS` object:
```javascript
ASSAULT_RIFLE: {
    damage: 18,        // Lower = less OP
    fireRate: 0.1,     // Lower = faster
    ammoCapacity: 30,  // More ammo = stronger
    // ...
}
```

### Change Map Layout
Edit `map.js` `generateMap()` method:
```javascript
this.platforms.push(new Platform(x, y, width, height));
this.hazards.push(new Hazard(x, y, width, height, type));
```

### AI Difficulty
Edit `game.js` enemy initialization:
```javascript
enemy.difficulty = 0.5;  // 0.5 = Easy, 1 = Medium, 1.5 = Hard
```

## Browser Compatibility

✅ Chrome 60+
✅ Firefox 55+
✅ Edge 79+
✅ Safari 11+ (limited controller support)

## License

MIT - Feel free to use, modify, and share!

## Credits

Inspired by **Mini Militia** by Appsomniacs
Built with **Vanilla JavaScript** + **Canvas API**

---

**Ready to dominate? Load up the game and show them what you've got! 🔥**
