const GAME_CONFIG = {
    TOTAL_ROUNDS: 50,
    GRID_SIZE: 5, // 5x5
    POINTS: {
        RED: 100,
        GREEN: 200,
        FAKE: -300
    },
    COMBO_MULTIPLIER: 0.5, // +50% por acierto
    MAX_SCORES: 10,
    DIFFICULTY: {
        EASY: { name: 'FÁCIL', time: 1500, color: '#4ecdc4' },
        MEDIUM: { name: 'NORMAL', time: 1000, color: '#ffd700' },
        HARD: { name: 'DIFÍCIL', time: 500, color: '#ff6b6b' }
    }
};

class ReflejosRapidos {
    constructor() {
        this.initializeDOMElements();
        this.initializeGameState();
        this.loadScores();
        this.setupEventListeners();
        this.showStartScreen();
    }

    initializeDOMElements() {
        // Pantallas
        this.startScreen = document.getElementById('startScreen');
        this.gamePlayScreen = document.getElementById('gamePlayScreen');
        this.resultsScreen = document.getElementById('resultsScreen');
        this.scoresScreen = document.getElementById('scoresScreen');
        
        // Elementos del juego
        this.gridContainer = document.getElementById('gridContainer');
        this.scoreDisplay = document.getElementById('scoreDisplay');
        this.comboDisplay = document.getElementById('comboDisplay');
        this.hitsDisplay = document.getElementById('hitsDisplay');
        this.roundDisplay = document.getElementById('roundDisplay');
        this.timerBar = document.getElementById('timerBar');
        this.difficultyText = document.getElementById('difficultyText');
        this.difficultyIndicator = document.getElementById('difficultyIndicator');
        
        // Resultados
        this.finalScore = document.getElementById('finalScore');
        this.finalMaxCombo = document.getElementById('finalMaxCombo');
        this.finalHits = document.getElementById('finalHits');
        this.finalAccuracy = document.getElementById('finalAccuracy');
        this.finalDifficulty = document.getElementById('finalDifficulty');
        
        // Puntuaciones
        this.scoresList = document.getElementById('scoresList');
        this.playerNameInput = document.getElementById('playerName');
        
        // Botones
        this.startGameBtn = document.getElementById('startGameBtn');
        this.showScoresBtn = document.getElementById('showScoresBtn');
        this.resetFastBtn = document.getElementById('resetFastBtn');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.menuBtn = document.getElementById('menuBtn');
        this.saveScoreBtn = document.getElementById('saveScoreBtn');
        this.clearScoresBtn = document.getElementById('clearScoresBtn');
        this.backFromScoresBtn = document.getElementById('backFromScoresBtn');
        
        // Dificultad
        this.easyBtn = document.getElementById('easyBtn');
        this.mediumBtn = document.getElementById('mediumBtn');
        this.hardBtn = document.getElementById('hardBtn');
    }

    initializeGameState() {
        this.score = 0;
        this.combo = 1.0;
        this.maxCombo = 1.0;
        this.currentRound = 0;
        this.hits = 0;
        this.misses = 0;
        this.gameActive = false;
        this.canClick = true;
        this.currentLight = null;
        this.timerInterval = null;
        this.difficulty = GAME_CONFIG.DIFFICULTY.MEDIUM; // Normal por defecto
        this.highScores = [];
    }

    setupEventListeners() {
        this.startGameBtn.addEventListener('click', () => this.startNewGame());
        this.showScoresBtn.addEventListener('click', () => this.showScores());
        this.resetFastBtn.addEventListener('click', () => this.resetGame());
        this.playAgainBtn.addEventListener('click', () => this.startNewGame());
        this.menuBtn.addEventListener('click', () => this.returnToMenu());
        this.saveScoreBtn.addEventListener('click', () => this.saveScore());
        this.clearScoresBtn.addEventListener('click', () => this.clearAllScores());
        this.backFromScoresBtn.addEventListener('click', () => this.hideScores());
        
        // Dificultad
        this.easyBtn.addEventListener('click', () => this.setDifficulty('EASY'));
        this.mediumBtn.addEventListener('click', () => this.setDifficulty('MEDIUM'));
        this.hardBtn.addEventListener('click', () => this.setDifficulty('HARD'));
    }

    setDifficulty(level) {
        this.difficulty = GAME_CONFIG.DIFFICULTY[level];
        
        // Actualizar UI de botones
        [this.easyBtn, this.mediumBtn, this.hardBtn].forEach(btn => {
            btn.classList.remove('active');
        });
        
        if (level === 'EASY') this.easyBtn.classList.add('active');
        if (level === 'MEDIUM') this.mediumBtn.classList.add('active');
        if (level === 'HARD') this.hardBtn.classList.add('active');
        
        // Actualizar color del indicador de dificultad
        if (this.difficultyIndicator) {
            this.difficultyIndicator.style.borderColor = this.difficulty.color;
        }
    }

    // ========== FUNCIONES DE PANTALLAS ==========
    showStartScreen() {
        this.startScreen.classList.remove('hidden');
        this.gamePlayScreen.classList.add('hidden');
        this.resultsScreen.classList.add('hidden');
        this.scoresScreen.classList.add('hidden');
    }

    showGameScreen() {
        this.startScreen.classList.add('hidden');
        this.gamePlayScreen.classList.remove('hidden');
        this.resultsScreen.classList.add('hidden');
        this.scoresScreen.classList.add('hidden');
    }

    showScores() {
        this.renderScores();
        this.startScreen.classList.add('hidden');
        this.scoresScreen.classList.remove('hidden');
    }

    hideScores() {
        this.scoresScreen.classList.add('hidden');
        this.showStartScreen();
    }

    // ========== FUNCIONES DEL JUEGO ==========
    startNewGame() {
        this.initializeGameState();
        this.createGrid();
        this.gameActive = true;
        this.difficultyText.textContent = this.difficulty.name;
        this.difficultyIndicator.style.borderColor = this.difficulty.color;
        this.nextRound();
        this.showGameScreen();
    }

    resetGame() {
        this.startNewGame();
    }

    returnToMenu() {
        this.gameActive = false;
        this.clearTimer();
        this.showStartScreen();
    }

    createGrid() {
        this.gridContainer.innerHTML = '';
        
        for (let i = 0; i < GAME_CONFIG.GRID_SIZE; i++) {
            for (let j = 0; j < GAME_CONFIG.GRID_SIZE; j++) {
                const btn = document.createElement('button');
                btn.className = 'grid-btn';
                btn.dataset.row = i;
                btn.dataset.col = j;
                
                btn.addEventListener('click', (e) => this.handleButtonClick(e, btn));
                btn.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    this.handleButtonClick(e, btn);
                }, { passive: false });
                
                this.gridContainer.appendChild(btn);
            }
        }
    }

    clearTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    nextRound() {
        if (!this.gameActive) return;
        
        this.clearTimer();
        this.currentRound++;
        
        if (this.currentRound > GAME_CONFIG.TOTAL_ROUNDS) {
            this.gameOver();
            return;
        }
        
        this.roundDisplay.textContent = this.currentRound;
        this.hitsDisplay.textContent = `${this.hits}/${GAME_CONFIG.TOTAL_ROUNDS}`;
        
        // Limpiar luz anterior
        if (this.currentLight) {
            const prevBtn = this.getButtonAt(this.currentLight.row, this.currentLight.col);
            if (prevBtn) {
                prevBtn.className = 'grid-btn';
            }
        }
        
        // Generar nueva luz
        this.generateNewLight();
        this.canClick = true;
        
        // Iniciar timer para que se apague sola
        this.startLightTimer();
    }

    generateNewLight() {
        const row = Math.floor(Math.random() * GAME_CONFIG.GRID_SIZE);
        const col = Math.floor(Math.random() * GAME_CONFIG.GRID_SIZE);
        
        // 20% de probabilidad de que sea falso
        const rand = Math.random();
        let type;
        
        if (rand < 0.2) {
            type = 'fake';
        } else {
            // 50% rojo, 50% verde entre los verdaderos
            type = Math.random() < 0.5 ? 'red' : 'green';
        }
        
        const btn = this.getButtonAt(row, col);
        btn.className = `grid-btn ${type}`;
        
        this.currentLight = { row, col, type };
    }

    startLightTimer() {
        const startTime = Date.now();
        const totalTime = this.difficulty.time;
        
        this.timerBar.style.width = '100%';
        this.timerBar.classList.remove('warning');
        
        this.timerInterval = setInterval(() => {
            if (!this.gameActive || !this.canClick) return;
            
            const elapsed = Date.now() - startTime;
            const remaining = Math.max(0, totalTime - elapsed);
            const percentage = (remaining / totalTime) * 100;
            
            this.timerBar.style.width = `${percentage}%`;
            
            // Advertencia visual cuando queda poco tiempo
            if (percentage < 25) {
                this.timerBar.classList.add('warning');
            }
            
            // Si se acaba el tiempo
            if (remaining <= 0) {
                this.clearTimer();
                this.timerBar.style.width = '0%';
                this.handleTimeout();
            }
        }, 50);
    }

    handleButtonClick(e, btn) {
        e.preventDefault();
        
        if (!this.gameActive || !this.canClick) return;
        
        const row = parseInt(btn.dataset.row);
        const col = parseInt(btn.dataset.col);
        
        // Verificar si es el botón correcto
        if (this.currentLight && row === this.currentLight.row && col === this.currentLight.col) {
            // Acierto (incluso si es falso)
            this.handleHit();
        } else {
            // Fallo (click en botón equivocado)
            this.handleMiss();
        }
    }

    handleTimeout() {
        if (!this.gameActive || !this.canClick) return;
        
        const type = this.currentLight.type;
        
        // ⚠️ CORRECCIÓN: Si es falso, no pasa nada al apagarse
        if (type === 'fake') {
            // La luz falsa se apaga sin consecuencias
            this.showFloatingMessage('⚪ Falso apagado', 'neutral');
            
            // Limpiar luz actual
            const btn = this.getButtonAt(this.currentLight.row, this.currentLight.col);
            if (btn) {
                btn.className = 'grid-btn';
            }
            
            this.canClick = false;
            
            // Siguiente ronda
            setTimeout(() => {
                this.nextRound();
            }, 300);
            
            return;
        }
        
        // Si es luz verdadera (roja o verde) y se apaga = fallo
        this.score -= 50;
        this.misses++;
        this.combo = 1.0;
        
        this.showFloatingMessage('⏰ Se apagó -50', 'bad');
        this.updateUI();
        this.canClick = false;
        
        // Limpiar luz actual
        const btn = this.getButtonAt(this.currentLight.row, this.currentLight.col);
        if (btn) {
            btn.className = 'grid-btn';
        }
        
        // Siguiente ronda
        setTimeout(() => {
            this.nextRound();
        }, 300);
    }

    handleHit() {
        const type = this.currentLight.type;
        let points = GAME_CONFIG.POINTS[type.toUpperCase()];
        
        // ⚠️ CORRECCIÓN: Si es falso, no afecta combo
        if (type === 'fake') {
            // Puntos negativos pero no afecta combo
            this.score += points; // points es negativo (-300)
            this.showFloatingMessage(`💥 ${points}`, 'bad');
        } else {
            // Es luz verdadera (roja o verde)
            // Aplicar combo
            points = Math.round(points * this.combo);
            this.score += points;
            this.hits++;
            
            // Actualizar combo (solo para luces verdaderas)
            this.combo += GAME_CONFIG.COMBO_MULTIPLIER;
            if (this.combo > this.maxCombo) {
                this.maxCombo = this.combo;
            }
            
            this.showFloatingMessage(`✨ +${points}`, 'good');
            
            if (this.combo > 1.5) {
                this.showFloatingMessage(`🔥 x${this.combo.toFixed(1)}`, 'combo');
            }
        }
        
        this.updateUI();
        this.canClick = false;
        this.clearTimer();
        
        // Limpiar luz actual
        const btn = this.getButtonAt(this.currentLight.row, this.currentLight.col);
        if (btn) {
            btn.className = 'grid-btn';
        }
        
        // Siguiente ronda
        setTimeout(() => {
            this.nextRound();
        }, 300);
    }

    handleMiss() {
        // Penalización por click en botón equivocado
        this.score -= 50;
        this.misses++;
        
        // Resetear combo
        this.combo = 1.0;
        
        this.showFloatingMessage('❌ Fallo -50', 'bad');
        this.updateUI();
        this.canClick = false;
        this.clearTimer();
        
        // Limpiar luz actual
        if (this.currentLight) {
            const btn = this.getButtonAt(this.currentLight.row, this.currentLight.col);
            if (btn) {
                btn.className = 'grid-btn';
            }
        }
        
        // Siguiente ronda
        setTimeout(() => {
            this.nextRound();
        }, 300);
    }

    updateUI() {
        this.scoreDisplay.textContent = this.score;
        this.comboDisplay.textContent = `x${this.combo.toFixed(1)}`;
        this.hitsDisplay.textContent = `${this.hits}/${GAME_CONFIG.TOTAL_ROUNDS}`;
    }

    showFloatingMessage(text, type) {
        const msg = document.createElement('div');
        msg.className = `floating-message ${type}`;
        msg.textContent = text;
        document.body.appendChild(msg);
        
        setTimeout(() => {
            msg.remove();
        }, 1000);
    }

    gameOver() {
        this.gameActive = false;
        this.clearTimer();
        
        const accuracy = Math.round((this.hits / GAME_CONFIG.TOTAL_ROUNDS) * 100);
        
        this.finalScore.textContent = this.score;
        this.finalMaxCombo.textContent = `x${this.maxCombo.toFixed(1)}`;
        this.finalHits.textContent = `${this.hits}/${GAME_CONFIG.TOTAL_ROUNDS}`;
        this.finalAccuracy.textContent = `${accuracy}%`;
        this.finalDifficulty.textContent = this.difficulty.name;
        
        this.gamePlayScreen.classList.add('hidden');
        this.resultsScreen.classList.remove('hidden');
    }

    // ========== UTILIDADES ==========
    getButtonAt(row, col) {
        return document.querySelector(`.grid-btn[data-row="${row}"][data-col="${col}"]`);
    }

    // ========== SISTEMA DE PUNTUACIONES ==========
    loadScores() {
        const saved = localStorage.getItem('reflejosRapidos_scores_v3');
        if (saved) {
            this.highScores = JSON.parse(saved);
        } else {
            this.highScores = [];
        }
    }

    saveScores() {
        localStorage.setItem('reflejosRapidos_scores_v3', JSON.stringify(this.highScores));
    }

    saveScore() {
        const playerName = this.playerNameInput.value.trim().toUpperCase();
        
        if (!playerName) {
            this.showFloatingMessage('❌ Ingresa tu nombre', 'bad');
            return;
        }
        
        const accuracy = Math.round((this.hits / GAME_CONFIG.TOTAL_ROUNDS) * 100);
        
        const newScore = {
            name: playerName,
            score: this.score,
            maxCombo: `x${this.maxCombo.toFixed(1)}`,
            accuracy: `${accuracy}%`,
            difficulty: this.difficulty.name,
            date: new Date().toLocaleDateString()
        };
        
        this.highScores.push(newScore);
        this.highScores.sort((a, b) => b.score - a.score);
        
        if (this.highScores.length > GAME_CONFIG.MAX_SCORES) {
            this.highScores = this.highScores.slice(0, GAME_CONFIG.MAX_SCORES);
        }
        
        this.saveScores();
        this.showFloatingMessage('✅ ¡Guardado!', 'good');
        
        setTimeout(() => {
            this.returnToMenu();
        }, 1000);
    }

    renderScores() {
        this.scoresList.innerHTML = '';
        
        if (this.highScores.length === 0) {
            this.scoresList.innerHTML = '<div class="score-item" style="justify-content: center;">🏆 No hay puntuaciones aún</div>';
            return;
        }
        
        this.highScores.forEach((score, index) => {
            const item = document.createElement('div');
            item.className = 'score-item';
            
            let medal = '';
            if (index === 0) medal = '🥇 ';
            else if (index === 1) medal = '🥈 ';
            else if (index === 2) medal = '🥉 ';
            
            item.innerHTML = `
                <span>${medal}${score.name}</span>
                <span>${score.score}</span>
                <span>${score.maxCombo}</span>
                <span>${score.difficulty}</span>
            `;
            
            this.scoresList.appendChild(item);
        });
    }

    clearAllScores() {
        if (confirm('¿Borrar todas las puntuaciones?')) {
            this.highScores = [];
            this.saveScores();
            this.renderScores();
            this.showFloatingMessage('🗑️ Borradas', 'bad');
        }
    }
}

// Iniciar juego
document.addEventListener('DOMContentLoaded', () => {
    new ReflejosRapidos();
});