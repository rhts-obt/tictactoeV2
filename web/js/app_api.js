/**
 * App Controller (API Version)
 * Handles UI interactions with C++ backend
 */

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize game API client
    const game = new TicTacToeAPI();
    const audio = new AudioController();

    // DOM Elements
    const screens = {
        menu: document.querySelector('[data-screen="menu"]'),
        game: document.querySelector('[data-screen="game"]')
    };

    const elements = {
        board: document.getElementById('board'),
        cells: document.querySelectorAll('.cell'),
        turnIndicator: document.getElementById('turnIndicator'),
        turnDot: document.getElementById('turnDot'),
        scoreX: document.getElementById('scoreX'),
        scoreO: document.getElementById('scoreO'),
        modeBadge: document.getElementById('modeBadge'),
        winLine: document.getElementById('winLine'),
        overlay: document.getElementById('overlay'),
        modalTitle: document.getElementById('modalTitle'),
        resetBtn: document.getElementById('resetBtn'),
        backBtn: document.getElementById('backBtn'),
        playAgainBtn: document.getElementById('playAgainBtn'),
        backToMenuBtn: document.getElementById('backToMenuBtn'),
        difficultySelect: document.getElementById('difficultySelect'),
        muteBtn: document.getElementById('muteBtn'),
        settingsBtn: document.getElementById('settingsBtn'),
        closeSettingsBtn: document.getElementById('closeSettingsBtn'),
        settingsOverlay: document.getElementById('settingsOverlay'),
        bgmVolume: document.getElementById('bgmVolume'),
        sfxVolume: document.getElementById('sfxVolume'),
        bgmVolLabel: document.getElementById('bgmVolLabel'),
        sfxVolLabel: document.getElementById('sfxVolLabel')
    };

    const menuButtons = document.querySelectorAll('[data-mode]');

    // ==================== NAVIGATION ====================
    function showScreen(screenName) {
        Object.values(screens).forEach(screen => screen.classList.remove('active'));
        screens[screenName].classList.add('active');

        if (screenName === 'menu') {
            audio.tryPlayBgm();
        }
    }

    function showOverlay(winner, isDraw) {
        if (isDraw) {
            elements.modalTitle.textContent = '🤝 Seri!';
            elements.modalTitle.className = 'modal__title draw';
            audio.playDraw();
        } else {
            elements.modalTitle.textContent = `🎉 Player ${winner} Menang!`;
            elements.modalTitle.className = `modal__title ${winner.toLowerCase()}`;
            audio.playWin();
        }
        elements.overlay.classList.add('show');
    }

    function hideOverlay() {
        elements.overlay.classList.remove('show');
    }

    // ==================== UI UPDATES ====================
    function updateBoard() {
        elements.cells.forEach((cell, index) => {
            const value = game.board[index];
            cell.textContent = value;
            cell.className = 'cell';
            if (value) {
                cell.classList.add('filled', value.toLowerCase());
            }
        });
    }

    function updateTurnIndicator() {
        const playerName = game.gameMode === 'pvc' && game.currentPlayer === 'O'
            ? 'Computer'
            : `Player ${game.currentPlayer}`;
        elements.turnIndicator.textContent = `Giliran ${playerName}`;
        elements.turnDot.className = `turn-dot ${game.currentPlayer.toLowerCase()}`;
    }

    function updateScore() {
        elements.scoreX.textContent = game.scoreX;
        elements.scoreO.textContent = game.scoreO;
    }

    function highlightWinningCells(combo) {
        combo.forEach(index => {
            elements.cells[index].classList.add('winning');
        });
    }

    function drawWinLine(combo) {
        const pos = game.getWinLinePosition(combo);
        if (!pos) return;
        const line = elements.winLine.querySelector('line');
        line.setAttribute('x1', pos.x1);
        line.setAttribute('y1', pos.y1);
        line.setAttribute('x2', pos.x2);
        line.setAttribute('y2', pos.y2);
        elements.winLine.classList.add('show');
    }

    function resetWinLine() {
        elements.winLine.classList.remove('show');
    }

    function updateUI() {
        updateBoard();
        updateTurnIndicator();
        updateScore();
    }

    // ==================== GAME LOGIC ====================
    async function handleCellClick(index) {
        if (game.gameOver) return;
        if (game.gameMode === 'pvc' && game.currentPlayer === 'O') return;

        const success = await game.makeMove(index);
        if (success) {
            audio.playClick();
            updateUI();
            checkGameEnd();

            // Computer's turn
            if (!game.gameOver && game.gameMode === 'pvc' && game.currentPlayer === 'O') {
                setTimeout(computerTurn, 500);
            }
        }
    }

    async function computerTurn() {
        if (game.gameOver) return;

        await game.computerMove();
        audio.playClick(); // Bot SFX
        updateUI();
        checkGameEnd();
    }

    function checkGameEnd() {
        const result = game.checkWinner();

        if (result) {
            game.gameOver = true;
            updateScore();
            highlightWinningCells(result.combo);
            drawWinLine(result.combo);

            setTimeout(() => {
                showOverlay(result.winner, false);
            }, 600);
            return;
        }

        if (game.isDraw()) {
            game.gameOver = true;
            setTimeout(() => {
                showOverlay(null, true);
            }, 300);
        }
    }

    async function resetGame() {
        await game.reset();
        updateUI();
        resetWinLine();
        elements.cells.forEach(cell => cell.classList.remove('winning'));
    }

    async function startGame(mode) {
        const diff = elements.difficultySelect ? elements.difficultySelect.value : 'medium';
        await game.setMode(mode, diff);
        updateUI();
        elements.modeBadge.textContent = mode === 'pvp' ? 'PvP' : `Bot (${diff})`;
        resetWinLine();
        elements.cells.forEach(cell => cell.classList.remove('winning'));
        showScreen('game');
    }

    // ==================== EVENT LISTENERS ====================
    // Menu buttons
    menuButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            startGame(btn.dataset.mode);
        });
    });

    // Cell clicks
    elements.cells.forEach((cell, index) => {
        cell.addEventListener('click', () => handleCellClick(index));
    });

    // Reset button
    elements.resetBtn.addEventListener('click', () => {
        audio.playClick();
        resetGame();
    });

    // Back button
    elements.backBtn.addEventListener('click', () => {
        showScreen('menu');
    });

    // Play again button
    elements.playAgainBtn.addEventListener('click', () => {
        hideOverlay();
        resetGame();
    });

    // Back to menu button
    elements.backToMenuBtn.addEventListener('click', () => {
        hideOverlay();
        showScreen('menu');
    });

    // Audio Mute
    if (elements.muteBtn) {
        elements.muteBtn.addEventListener('click', () => {
            const isMuted = audio.toggleMute();
            elements.muteBtn.textContent = isMuted ? '🔇' : '🔊';
        });
    }

    // Settings Modal Open
    if (elements.settingsBtn) {
        elements.settingsBtn.addEventListener('click', () => {
            elements.settingsOverlay.classList.add('show');
        });
    }

    // Settings Modal Close
    if (elements.closeSettingsBtn) {
        elements.closeSettingsBtn.addEventListener('click', () => {
            elements.settingsOverlay.classList.remove('show');
        });
    }

    // Close settings when clicking overlay background
    if (elements.settingsOverlay) {
        elements.settingsOverlay.addEventListener('click', (e) => {
            if (e.target === elements.settingsOverlay) {
                elements.settingsOverlay.classList.remove('show');
            }
        });
    }

    // BGM Volume Slider
    if (elements.bgmVolume) {
        elements.bgmVolume.addEventListener('input', (e) => {
            const value = e.target.value;
            audio.setBgmVolume(value);
            if (elements.bgmVolLabel) {
                elements.bgmVolLabel.textContent = value + '%';
            }
        });
    }

    // SFX Volume Slider
    if (elements.sfxVolume) {
        elements.sfxVolume.addEventListener('input', (e) => {
            const value = e.target.value;
            audio.setSfxVolume(value);
            if (elements.sfxVolLabel) {
                elements.sfxVolLabel.textContent = value + '%';
            }
            // Play test sound
            audio.playClick();
        });
    }

    // Enable Audio Context and BGM on first interaction
    document.body.addEventListener('click', () => {
        audio.ensureContext();
        audio.tryPlayBgm();
    }, { once: true });

    // Ensure context on any button click just in case
    document.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
            audio.ensureContext();
            audio.tryPlayBgm();
        });
    });

    // Initial state fetch
    await game.fetchState();
    updateUI();
});
