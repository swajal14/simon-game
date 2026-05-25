class SimonGame {
    constructor() {
        this.sequence = [];
        this.playerSequence = [];
        this.level = 1;
        this.score = 0;
        this.isGameActive = false;
        this.isPlayerTurn = false;
        this.colors = ['green', 'red', 'yellow', 'blue'];
        this.buttonElements = {
            green: document.querySelector('.green'),
            red: document.querySelector('.red'),
            yellow: document.querySelector('.yellow'),
            blue: document.querySelector('.blue')
        };
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.statusElement = document.getElementById('status');
        this.levelElement = document.getElementById('level');
        this.scoreElement = document.getElementById('score');

        this.setupEventListeners();
        this.createAudioContext();
    }

    

    createAudioContext() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.frequencies = {
            green: 329.63,
            red: 293.66,
            yellow: 392,
            blue: 246.94
        };
    }

    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());

        this.colors.forEach(color => {
            this.buttonElements[color].addEventListener('click', () => {
                if (this.isGameActive && this.isPlayerTurn) {
                    this.playerAction(color);
                }
            });
        });
    }

    startGame() {
        this.resetGame();
        this.isGameActive = true;
        this.startBtn.disabled = true;
        this.nextRound();
    }

    resetGame() {
        this.sequence = [];
        this.playerSequence = [];
        this.level = 1;
        this.score = 0;
        this.isGameActive = false;
        this.isPlayerTurn = false;
        this.startBtn.disabled = false;
        this.updateDisplay();
        this.statusElement.textContent = 'Press Start to begin';
    }

    nextRound() {
        this.playerSequence = [];
        this.level = this.sequence.length + 1;
        this.score = (this.level - 1) * 10;
        this.updateDisplay();
        this.statusElement.textContent = `Level ${this.level}`;
        this.playSequence();
    }

    playSequence() {
        const randomColor = this.colors[Math.floor(Math.random() * this.colors.length)];
        this.sequence.push(randomColor);

        this.isPlayerTurn = false;
        let delay = 500;

        this.sequence.forEach((color, index) => {
            setTimeout(() => {
                this.activateButton(color);
            }, delay + index * 600);
        });

        delay += this.sequence.length * 600 + 300;
        setTimeout(() => {
            this.isPlayerTurn = true;
            this.statusElement.textContent = 'Your turn!';
        }, delay);
    }

    playerAction(color) {
        this.playerSequence.push(color);
        this.activateButton(color);

        if (!this.checkSequence()) {
            return;
        }

        if (this.playerSequence.length === this.sequence.length) {
            this.isPlayerTurn = false;
            this.statusElement.textContent = 'Correct! Next level...';
            setTimeout(() => this.nextRound(), 2000);
        }
    }

    checkSequence() {
        const currentIndex = this.playerSequence.length - 1;

        if (this.playerSequence[currentIndex] !== this.sequence[currentIndex]) {
            this.gameOver();
            return false;
        }

        return true;
    }

    gameOver() {
        this.isGameActive = false;
        this.isPlayerTurn = false;
        this.startBtn.disabled = false;
        this.statusElement.textContent = `Game Over! Final Level: ${this.level}`;
    }

    activateButton(color) {
        const button = this.buttonElements[color];
        button.classList.add('active');
        this.playSound(color);

        setTimeout(() => {
            button.classList.remove('active');
        }, 300);
    }

    playSound(color) {
        const frequency = this.frequencies[color];
        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.value = frequency;
        
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

        oscillator.start(now);
        oscillator.stop(now + 0.2);
    }

    updateDisplay() {
        this.levelElement.textContent = this.level;
         this.scoreElement.textContent = this.score;
    }
}

// Initialize the game when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new SimonGame();
});
