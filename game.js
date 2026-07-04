// Game Variables
let gameState = {
    score: 0,
    lives: 3,
    level: 1,
    gameRunning: false,
    gamePaused: false,
    targets: [],
    targetSpeed: 2,
    targetSpawnRate: 1500
};

const gameBoard = document.getElementById('gameBoard');
const player = document.getElementById('player');
const scoreDisplay = document.getElementById('score');
const livesDisplay = document.getElementById('lives');
const levelDisplay = document.getElementById('level');
const messageDisplay = document.getElementById('message');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

let playerX = gameBoard.clientWidth / 2;
let spawnIntervalId;
let gameLoopId;

// Event Listeners
document.addEventListener('mousemove', movePlayer);
gameBoard.addEventListener('click', shootTarget);
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
resetBtn.addEventListener('click', resetGame);

// Move Player (Gun)
function movePlayer(e) {
    if (!gameState.gameRunning || gameState.gamePaused) return;
    
    const rect = gameBoard.getBoundingClientRect();
    playerX = e.clientX - rect.left;
    playerX = Math.max(0, Math.min(playerX, gameBoard.clientWidth - player.clientWidth));
    player.style.left = playerX + 'px';
}

// Shoot Target
function shootTarget(e) {
    if (!gameState.gameRunning || gameState.gamePaused) return;
    
    const rect = gameBoard.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    gameState.targets.forEach((target, index) => {
        const targetRect = target.element.getBoundingClientRect();
        const targetRelativeRect = {
            left: targetRect.left - rect.left,
            top: targetRect.top - rect.top,
            right: targetRect.right - rect.left,
            bottom: targetRect.bottom - rect.top
        };
        
        if (clickX >= targetRelativeRect.left && 
            clickX <= targetRelativeRect.right &&
            clickY >= targetRelativeRect.top && 
            clickY <= targetRelativeRect.bottom) {
            
            hitTarget(index);
        }
    });
}

// Hit Target
function hitTarget(index) {
    const target = gameState.targets[index];
    target.element.classList.add('hit');
    
    createExplosion(target.x, target.y);
    
    gameState.score += 10;
    scoreDisplay.textContent = gameState.score;
    
    // Play sound effect (optional)
    playSound();
    
    setTimeout(() => {
        target.element.remove();
        gameState.targets.splice(index, 1);
        
        // Check if all targets are destroyed
        if (gameState.targets.length === 0 && gameState.gameRunning) {
            nextLevel();
        }
    }, 500);
}

// Create Explosion Effect
function createExplosion(x, y) {
    for (let i = 0; i < 8; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.width = '10px';
        particle.style.height = '10px';
        particle.style.background = ['#ff6600', '#ffff00', '#ff3300'][Math.floor(Math.random() * 3)];
        particle.style.borderRadius = '50%';
        
        gameBoard.appendChild(particle);
        
        const angle = (i / 8) * Math.PI * 2;
        const velocity = 5;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        let px = x, py = y;
        let pvx = vx, pvy = vy;
        const duration = 500;
        const startTime = Date.now();
        
        const animateParticle = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            pvy += 0.1; // gravity
            px += pvx;
            py += pvy;
            
            particle.style.left = px + 'px';
            particle.style.top = py + 'px';
            particle.style.opacity = 1 - progress;
            
            if (progress < 1) {
                requestAnimationFrame(animateParticle);
            } else {
                particle.remove();
            }
        };
        
        animateParticle();
    }
}

// Spawn Target
function spawnTarget() {
    if (!gameState.gameRunning || gameState.gamePaused) return;
    
    const targetElement = document.createElement('div');
    targetElement.className = 'target';
    
    const x = Math.random() * (gameBoard.clientWidth - 40);
    const y = -40;
    
    targetElement.style.left = x + 'px';
    targetElement.style.top = y + 'px';
    
    gameBoard.appendChild(targetElement);
    
    const target = {
        element: targetElement,
        x: x + 20,
        y: y + 20,
        vx: (Math.random() - 0.5) * 3,
        vy: gameState.targetSpeed + (Math.random() - 0.5)
    };
    
    gameState.targets.push(target);
}

// Update Targets Position
function updateTargets() {
    gameState.targets.forEach((target, index) => {
        target.x += target.vx;
        target.y += target.vy;
        
        target.element.style.left = target.x + 'px';
        target.element.style.top = target.y + 'px';
        
        // Check if target is out of bounds
        if (target.y > gameBoard.clientHeight) {
            target.element.remove();
            gameState.targets.splice(index, 1);
            gameState.lives--;
            livesDisplay.textContent = gameState.lives;
            messageDisplay.textContent = '❌ เสีย 1 ชีวิต!';
            
            setTimeout(() => {
                messageDisplay.textContent = '';
            }, 2000);
            
            if (gameState.lives <= 0) {
                endGame();
            }
        }
    });
}

// Game Loop
function gameLoop() {
    if (gameState.gameRunning && !gameState.gamePaused) {
        updateTargets();
        gameLoopId = requestAnimationFrame(gameLoop);
    }
}

// Start Game
function startGame() {
    if (gameState.gameRunning) return;
    
    gameState.gameRunning = true;
    gameState.gamePaused = false;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    messageDisplay.textContent = '🎮 เกมเริ่มต้นแล้ว!';
    
    setTimeout(() => {
        messageDisplay.textContent = '';
    }, 2000);
    
    spawnIntervalId = setInterval(spawnTarget, gameState.targetSpawnRate);
    gameLoop();
}

// Toggle Pause
function togglePause() {
    gameState.gamePaused = !gameState.gamePaused;
    pauseBtn.textContent = gameState.gamePaused ? 'ทำการต่อ' : 'หยุดชั่วคราว';
    messageDisplay.textContent = gameState.gamePaused ? '⏸️ หยุดชั่วคราว' : '▶️ ทำการต่อ';
}

// Next Level
function nextLevel() {
    gameState.level++;
    gameState.targetSpeed += 1;
    gameState.targetSpawnRate = Math.max(800, gameState.targetSpawnRate - 200);
    
    levelDisplay.textContent = gameState.level;
    messageDisplay.textContent = `🎉 ขึ้นเลเวล ${gameState.level}! 🎉`;
    
    clearInterval(spawnIntervalId);
    spawnIntervalId = setInterval(spawnTarget, gameState.targetSpawnRate);
    
    setTimeout(() => {
        messageDisplay.textContent = '';
    }, 2000);
}

// End Game
function endGame() {
    gameState.gameRunning = false;
    clearInterval(spawnIntervalId);
    cancelAnimationFrame(gameLoopId);
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    messageDisplay.textContent = `💀 เกมจบแล้ว! คะแนนสุดท้าย: ${gameState.score} (เลเวล ${gameState.level})`;
}

// Reset Game
function resetGame() {
    gameState = {
        score: 0,
        lives: 3,
        level: 1,
        gameRunning: false,
        gamePaused: false,
        targets: [],
        targetSpeed: 2,
        targetSpawnRate: 1500
    };
    
    scoreDisplay.textContent = '0';
    livesDisplay.textContent = '3';
    levelDisplay.textContent = '1';
    messageDisplay.textContent = '';
    
    gameState.targets.forEach(target => {
        target.element.remove();
    });
    gameState.targets = [];
    
    clearInterval(spawnIntervalId);
    cancelAnimationFrame(gameLoopId);
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = 'หยุดชั่วคราว';
}

// Play Sound Effect
function playSound() {
    // Create a simple beep sound using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gain.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        // Audio context not supported
    }
}
