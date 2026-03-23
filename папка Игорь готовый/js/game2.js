// js/game2.js (третья версия)
function playSampleSound(type) {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    if (type === 'green') {
        oscillator.type = 'sine';
        oscillator.frequency.value = 880;
    } else if (type === 'red') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.value = 440;
    }
    oscillator.start();
    oscillator.stop(0.2);
}

/*document.addEventListener('DOMContentLoaded', function() {
    const greenSample = document.getElementById('green-sound-sample');
    const redSample = document.getElementById('red-sound-sample');
    if (greenSample) {
        greenSample.addEventListener('click', () => playSampleSound('green'));
    }
    if (redSample) {
        redSample.addEventListener('click', () => playSampleSound('red'));
    }
});*/

class Game {
    constructor() {
        this.canvas = document.getElementById("game");
        this.button = document.getElementById("button");
        this.ctx = this.canvas.getContext("2d");

        this.whiteScreen = new Label(0, 0, 500, 500, 'white');
        this.whiteScreen.set_text('Ждите сигнала', 'black', 36);
        this.whiteScreen.set_gradient('#f0f8ff', '#ffffff');

        this.greenScreen = new Label(0, 0, 500, 500, 'white');

        this.redScreen = new Label(0, 0, 500, 500, 'white');

        this.blueScreen = new Label(0, 0, 500, 500, 'blue');
        this.blueScreen.set_gradient('#7f9cf5', '#4c6ef5');

        this.firstScreen = new Label(0, 0, 500, 500, '#1d008f');
        this.firstScreen.set_image('images/brain_2.png');

        this.finalScreen = new Label(0, 0, 500, 500, '#1d008f');
        this.finalScreen.set_image('images/brain_1.jpg');

        this.nowScreen = this.firstScreen;

        this.game_state = null;

        this.reaction_timer = null;
        this.waitTime = null;
        this.reactionTime = null;
        this.red_time = null;
        this.blue_time = null;

        this.good = 0;
        this.fail = 0;
        this.fallstart = 0;
        this.timeMiddle = 0;
        this.listTime = [];
        this.attempts = 0;

        // Для последовательности сигналов (механика из первой версии)
        this.mainList = [];
    }

    game_loop() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.nowScreen.draw(this.ctx);
        requestAnimationFrame(() => this.game_loop());
    }

    playSound() {
        this.audio_ctx = new AudioContext();
        this.audio_ctx.resume();
        this.ax = this.audio_ctx.createOscillator();
        this.volume = this.audio_ctx.createGain();
        this.ax.connect(this.volume);
        this.volume.connect(this.audio_ctx.destination);

        if (this.game_state === 'green') {
            this.ax.type = 'sine';
            this.ax.frequency.value = 880;
        } else {
            this.ax.type = 'sawtooth';
            this.ax.frequency.value = 440;
        }
        this.ax.start();
        this.ax.stop(0.2);
    }

    startTest() {
        if (this.attempts >= 30) {  // было 5, стало 30
            this.final();
        } else {
            this.attempts += 1;
            console.log('попытка');
            this.game_state = 'white';
            this.nowScreen = this.whiteScreen;
            let waiting = Math.random() * 2000 + 3000;
            this.waitTime = setTimeout(() => this.showColor(), waiting);
        }
    }

    showColor() {
        let first = this.mainList.shift();
        if (first === 1) {  // зелёный
            this.game_state = 'green';
            this.nowScreen = this.greenScreen;
            this.reactionTime = Date.now();
            this.playSound();
        } else {  // красный
            this.game_state = 'red';
            this.nowScreen = this.redScreen;
            this.playSound();
            this.red_time = setTimeout(() => this.startTest(), 2500);
        }
    }

    ChangeScreen(event) {
        const canPos = this.canvas.getBoundingClientRect();
        const dx = canPos.left;
        const dy = canPos.top;
        const cursorX = event.clientX - dx;
        const cursorY = event.clientY - dy;
        if (this.nowScreen.collidepoint(cursorX, cursorY)) {
            if (this.game_state === 'white') {
                this.fallstart++;
                this.showResult('Фальшстарт');
            } else if (this.game_state === 'green') {
                let time = Date.now() - this.reactionTime;
                this.listTime.push(time);
                this.good++;
                this.showResult('Реакция ' + time);
            } else if (this.game_state === 'red') {
                this.fail++;
                if (this.red_time) {
                    clearTimeout(this.red_time);
                }
                this.showResult('Зря нажал');
            } else if (this.game_state === 'blue') {
                if (this.blue_time) {
                    clearTimeout(this.blue_time);
                }
                this.startTest();
            }
        }
        this.updateStatus();
    }

    final() {
        this.updateStatus();
        this.nowScreen = this.finalScreen;
        this.game_state = 'final';
        if (this.waitTime) {
            clearTimeout(this.waitTime);
        }
        let sum = 0;
        this.listTime.forEach(result => sum += result);
        const average = sum / this.listTime.length;
        console.log(average);
        if (window.storage) {
            storage.saveResult(Math.round(average), this.good, this.fallstart, this.fail);
        }
    }

    showResult(writing) {
        this.updateStatus();
        this.game_state = 'blue';
        this.nowScreen = this.blueScreen;
        this.nowScreen.set_text(writing, 'black', 36);
        if (this.waitTime) {
            clearTimeout(this.waitTime);
        }

        if (this.attempts < 30) {  // было 5, стало 30
            this.blue_time = setTimeout(() => this.startTest(), 3000);
        } else {
            setTimeout(() => this.final(), 3000);
        }
    }

    updateStatus() {
        const stat = document.getElementById('status');
        if (!stat) return;
        let text = 'Удачно✅ ' + this.good + '\n';
        text += 'Фальшстарты🏁 ' + this.fallstart + '\n';
        text += 'Ошибки⛔️ ' + this.fail + '\n';
        stat.innerText = text;
    }

    startButton() {
        this.button.textContent = 'Заново';
        console.log('игра');
        this.good = 0;
        this.fail = 0;
        this.fallstart = 0;
        this.timeMiddle = 0;
        this.listTime = [];
        this.attempts = 0;
        if (this.waitTime) {
            clearTimeout(this.waitTime);
        }

        // Генерация последовательности сигналов (из первой версии)
        this.mainList = [];
        const numbers = [1, 1, 1, 1, 2, 2];  // 1 — зелёный, 2 — красный
        for (let i = 1; i <= 5; i++) {      // 5 раз по 6 = 30 попыток
            let newNumbers = numbers.sort(() => Math.random() - 0.5);
            newNumbers.forEach((result) => {
                this.mainList.push(result);
            });
        }
        console.log(this.mainList);

        this.updateStatus();
        this.startTest();
    }
}

class Area {
    constructor(x = 0, y = 0, width = 0, height = 0, color = null) {
        this.rect = { x, y, width, height };
        this.fill_color = color;
    }
    color(new_color) { this.fill_color = new_color; }
    fill(ctx) {
        if (this.fill_color) {
            ctx.fillStyle = this.fill_color;
            ctx.fillRect(this.rect.x, this.rect.y, this.rect.width, this.rect.height);
        }
    }
    collidepoint(x, y) {
        return x >= this.rect.x && x <= this.rect.x + this.rect.width &&
               y >= this.rect.y && y <= this.rect.y + this.rect.height;
    }
    move(x, y) { this.rect.x += x; this.rect.y += y; }
}

class Label extends Area {
    constructor(x = 0, y = 0, width = 10, height = 10, color = null) {
        super(x, y, width, height, color);
        this.text = '';
        this.text_color = 'black';
        this.font_size = 12;
        this.font_family = 'Arial';
        this.gradient = null;
        this.image = null;
    }
    set_text(text, text_color = 'black', font_size = 12) {
        this.text = text; this.text_color = text_color; this.font_size = font_size;
    }
    set_image(way) {
        this.image = new Image();
        this.image.src = way;
    }
    set_gradient(color1, color2) {
        this.gradient = {
            x0: this.rect.x, y0: this.rect.y,
            x1: this.rect.x + this.rect.width, y1: this.rect.y + this.rect.height,
            color1: color1, color2: color2
        };
    }
    fill(ctx) {
        if (this.gradient) {
            let grad = ctx.createLinearGradient(this.gradient.x0, this.gradient.y0, this.gradient.x1, this.gradient.y1);
            grad.addColorStop(0, this.gradient.color1);
            grad.addColorStop(1, this.gradient.color2);
            ctx.fillStyle = grad;
            ctx.fillRect(this.rect.x, this.rect.y, this.rect.width, this.rect.height);
        } else if (this.fill_color) {
            ctx.fillStyle = this.fill_color;
            ctx.fillRect(this.rect.x, this.rect.y, this.rect.width, this.rect.height);
        }
    }
    draw(ctx) {
        if (this.image && this.image.complete) {
            ctx.drawImage(this.image, this.rect.x, this.rect.y, this.rect.width, this.rect.height);
        } else {
            this.fill(ctx);
        }
        ctx.font = this.font_size + 'px ' + this.font_family;
        ctx.fillStyle = this.text_color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const centerX = this.rect.x + this.rect.width / 2;
        const centerY = this.rect.y + this.rect.height / 2;
        ctx.fillText(this.text, centerX, centerY);
    }
}

const game = new Game();
game.updateStatus();

game.canvas.addEventListener("click", game.ChangeScreen.bind(game));
game.button.addEventListener("click", game.startButton.bind(game));

const greenSample = document.getElementById('green-sound-sample');
const redSample = document.getElementById('red-sound-sample');
greenSample.addEventListener('click', playSampleSound.bind(null, 'green'));
redSample.addEventListener('click', playSampleSound.bind(null, 'red'));

game.game_loop();