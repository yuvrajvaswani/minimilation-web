// Menu System
class MenuItem {
    constructor(text, callback, x, y, width, height) {
        this.text = text;
        this.callback = callback;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.hovered = false;
    }

    update(mouseX, mouseY) {
        this.hovered = mouseX >= this.x &&
                      mouseX <= this.x + this.width &&
                      mouseY >= this.y &&
                      mouseY <= this.y + this.height;
    }

    draw(ctx) {
        ctx.fillStyle = this.hovered ? '#FF6600' : '#0066FF';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.text, this.x + this.width / 2, this.y + this.height / 2);
    }

    isClicked(mouseX, mouseY) {
        if (this.hovered) {
            this.callback();
            return true;
        }
        return false;
    }
}

class CharacterSelector {
    constructor(onSelect) {
        this.onSelect = onSelect;
        this.selectedCharacters = new Set();
        this.characters = [
            { name: 'Blue', color: '#0066FF', number: 1 },
            { name: 'Red', color: '#FF0000', number: 2 },
            { name: 'Green', color: '#00FF00', number: 3 },
            { name: 'Yellow', color: '#FFFF00', number: 4 }
        ];
        this.buttons = [];
        this.startButton = null;
        this.createButtons();
    }

    createButtons() {
        const buttonWidth = 150;
        const buttonHeight = 100;
        const spacing = 200;
        const startY = 150;

        this.buttons = this.characters.map((char, index) => ({
            char,
            x: 100 + index * spacing,
            y: startY,
            width: buttonWidth,
            height: buttonHeight,
            hovered: false,
            selected: false
        }));

        this.startButton = new MenuItem('START GAME', () => {
            if (this.selectedCharacters.size > 0) {
                this.onSelect(Array.from(this.selectedCharacters));
            }
        }, 450, 550, 300, 50);
    }

    update(mouseX, mouseY) {
        this.buttons.forEach(btn => {
            btn.hovered = mouseX >= btn.x &&
                         mouseX <= btn.x + btn.width &&
                         mouseY >= btn.y &&
                         mouseY <= btn.y + btn.height;
        });

        this.startButton.update(mouseX, mouseY);
    }

    handleClick(mouseX, mouseY) {
        this.buttons.forEach(btn => {
            if (btn.hovered) {
                btn.selected = !btn.selected;
                if (btn.selected) {
                    this.selectedCharacters.add(btn.char.number);
                } else {
                    this.selectedCharacters.delete(btn.char.number);
                }
            }
        });

        this.startButton.isClicked(mouseX, mouseY);
    }

    draw(ctx) {
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Title
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('MINI MILITIA', ctx.canvas.width / 2, 60);

        ctx.font = '20px Arial';
        ctx.fillText('Select your character(s)', ctx.canvas.width / 2, 110);

        // Character buttons
        this.buttons.forEach(btn => {
            ctx.fillStyle = btn.selected ? btn.char.color : '#333';
            if (btn.hovered) {
                ctx.fillStyle = btn.char.color;
            }
            ctx.fillRect(btn.x, btn.y, btn.width, btn.height);

            ctx.strokeStyle = btn.selected ? '#FFF' : '#666';
            ctx.lineWidth = 3;
            ctx.strokeRect(btn.x, btn.y, btn.width, btn.height);

            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(btn.char.name, btn.x + btn.width / 2, btn.y + btn.height / 2 - 10);

            ctx.font = '14px Arial';
            ctx.fillText(`P${btn.char.number}`, btn.x + btn.width / 2, btn.y + btn.height / 2 + 15);

            if (btn.selected) {
                ctx.fillStyle = '#FFD700';
                ctx.font = 'bold 16px Arial';
                ctx.fillText('✓ SELECTED', btn.x + btn.width / 2, btn.y + btn.height + 30);
            }
        });

        // Player count info
        ctx.fillStyle = '#FFF';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Players Selected: ${this.selectedCharacters.size}/4`, ctx.canvas.width / 2, 480);

        // Start button
        if (this.selectedCharacters.size > 0) {
            this.startButton.draw(ctx);
        } else {
            ctx.fillStyle = '#666';
            ctx.fillRect(this.startButton.x, this.startButton.y, this.startButton.width, this.startButton.height);
            ctx.fillStyle = '#999';
            ctx.font = 'bold 18px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('SELECT AT LEAST 1 PLAYER', 
                this.startButton.x + this.startButton.width / 2, 
                this.startButton.y + this.startButton.height / 2);
        }

        // Instructions
        ctx.fillStyle = '#AAA';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Click characters to select them. Can select 1-4 players.', ctx.canvas.width / 2, 700);
    }
}

class GameOverScreen {
    constructor(winners, allPlayers, onRestart) {
        this.winners = winners;
        this.allPlayers = allPlayers;
        this.onRestart = onRestart;
        this.restartButton = new MenuItem('PLAY AGAIN', onRestart, 450, 500, 300, 50);
    }

    update(mouseX, mouseY) {
        this.restartButton.update(mouseX, mouseY);
    }

    handleClick(mouseX, mouseY) {
        this.restartButton.isClicked(mouseX, mouseY);
    }

    draw(ctx) {
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Title
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 60px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', ctx.canvas.width / 2, 100);

        // Winners
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 28px Arial';
        if (this.winners.length === 1) {
            ctx.fillStyle = this.winners[0].color;
            ctx.fillText(`PLAYER ${this.winners[0].playerNumber} WINS!`, ctx.canvas.width / 2, 180);
        } else {
            ctx.fillStyle = '#FFD700';
            ctx.fillText('TIE!', ctx.canvas.width / 2, 180);
        }

        // Scoreboard
        ctx.fillStyle = '#FFF';
        ctx.font = '18px Arial';
        ctx.textAlign = 'left';

        let y = 260;
        this.allPlayers.forEach((player, i) => {
            ctx.fillStyle = player.color;
            ctx.fillText(
                `P${player.playerNumber}: ${player.kills} kills, ${player.deaths} deaths (${(player.killStreak).toFixed(1)}x streak)`,
                ctx.canvas.width / 2 - 200,
                y
            );
            y += 40;
        });

        // Restart button
        this.restartButton.draw(ctx);
    }
}
