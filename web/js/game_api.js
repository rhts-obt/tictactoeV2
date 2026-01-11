/**
 * Game API Client
 * Handles communication with C++ backend server
 */

const API_BASE = '';

class TicTacToeAPI {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.scoreX = 0;
        this.scoreO = 0;
        this.gameMode = 'pvp';
        this.difficulty = 'medium';
        this.gameOver = false;
        this.winner = null;
        this.winCombo = null;
    }

    async fetchState() {
        try {
            const response = await fetch(`${API_BASE}/api/state`);
            const data = await response.json();
            this.updateFromServer(data);
            return data;
        } catch (error) {
            console.error('Failed to fetch state:', error);
            return null;
        }
    }

    updateFromServer(data) {
        this.board = data.board;
        this.currentPlayer = data.currentPlayer;
        this.scoreX = data.scoreX;
        this.scoreO = data.scoreO;
        this.gameMode = data.gameMode;
        this.difficulty = data.difficulty;
        this.winner = data.winner;
        this.winCombo = data.winCombo;
        this.gameOver = data.winner !== null || data.isDraw;
    }

    async makeMove(index) {
        if (this.board[index] !== '' || this.gameOver) {
            return false;
        }

        try {
            const response = await fetch(`${API_BASE}/api/move?index=${index}`);
            const data = await response.json();
            this.updateFromServer(data);
            return true;
        } catch (error) {
            console.error('Failed to make move:', error);
            return false;
        }
    }

    async computerMove() {
        try {
            const response = await fetch(`${API_BASE}/api/computer-move`);
            const data = await response.json();
            this.updateFromServer(data);
            return true;
        } catch (error) {
            console.error('Failed to get computer move:', error);
            return false;
        }
    }

    async reset() {
        try {
            const response = await fetch(`${API_BASE}/api/reset`);
            const data = await response.json();
            this.updateFromServer(data);
        } catch (error) {
            console.error('Failed to reset:', error);
        }
    }

    async setMode(mode, difficulty = 'medium') {
        try {
            const response = await fetch(`${API_BASE}/api/set-mode?mode=${mode}&difficulty=${difficulty}`);
            const data = await response.json();
            this.updateFromServer(data);
        } catch (error) {
            console.error('Failed to set mode:', error);
        }
    }

    checkWinner() {
        if (this.winner) {
            return { winner: this.winner, combo: this.winCombo };
        }
        return null;
    }

    isDraw() {
        return this.board.every(cell => cell !== '') && !this.winner;
    }

    getWinLinePosition(combo) {
        const WIN_LINE_POSITIONS = {
            '0,1,2': { x1: 5, y1: 17, x2: 95, y2: 17 },
            '3,4,5': { x1: 5, y1: 50, x2: 95, y2: 50 },
            '6,7,8': { x1: 5, y1: 83, x2: 95, y2: 83 },
            '0,3,6': { x1: 17, y1: 5, x2: 17, y2: 95 },
            '1,4,7': { x1: 50, y1: 5, x2: 50, y2: 95 },
            '2,5,8': { x1: 83, y1: 5, x2: 83, y2: 95 },
            '0,4,8': { x1: 5, y1: 5, x2: 95, y2: 95 },
            '2,4,6': { x1: 95, y1: 5, x2: 5, y2: 95 }
        };
        const key = combo.join(',');
        return WIN_LINE_POSITIONS[key];
    }
}

// Export for use in app.js
window.TicTacToeAPI = TicTacToeAPI;
