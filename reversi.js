const SIZE = 8;
const EMPTY = 0, BLACK = 1, WHITE = 2;
let board = [];
let currentPlayer = BLACK;
let gameOver = false;

const directions = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],          [0, 1],
    [1, -1],  [1, 0], [1, 1]
];

function initBoard() {
    board = Array.from({ length: SIZE }, () => Array(SIZE).fill(EMPTY));
    board[3][3] = WHITE;
    board[3][4] = BLACK;
    board[4][3] = BLACK;
    board[4][4] = WHITE;
    currentPlayer = BLACK;
    gameOver = false;
}

function renderBoard() {
    const boardDiv = document.getElementById('board');
    boardDiv.innerHTML = '';
    const validMoves = getValidMoves(currentPlayer);
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            if (board[r][c] === BLACK) cell.classList.add('black');
            if (board[r][c] === WHITE) cell.classList.add('white');
            // Add hint if this is a valid move
            if (validMoves.some(([vr, vc]) => vr === r && vc === c)) {
                cell.classList.add('hint');
            }
            cell.addEventListener('click', () => handleMove(r, c));
            boardDiv.appendChild(cell);
        }
    }
    updateStatus();
}

function isValidMove(r, c, player) {
    if (board[r][c] !== EMPTY) return false;
    for (const [dr, dc] of directions) {
        let nr = r + dr, nc = c + dc, foundOpponent = false;
        while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === 3 - player) {
            nr += dr; nc += dc; foundOpponent = true;
        }
        if (foundOpponent && nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) {
            return true;
        }
    }
    return false;
}

function getValidMoves(player) {
    const moves = [];
    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (isValidMove(r, c, player)) moves.push([r, c]);
        }
    }
    return moves;
}

function handleMove(r, c) {
    if (gameOver || !isValidMove(r, c, currentPlayer)) return;
    makeMove(r, c, currentPlayer);
    currentPlayer = 3 - currentPlayer;
    if (getValidMoves(currentPlayer).length === 0) {
        currentPlayer = 3 - currentPlayer;
        if (getValidMoves(currentPlayer).length === 0) {
            gameOver = true;
        }
    }
    renderBoard();
}

function makeMove(r, c, player) {
    board[r][c] = player;
    for (const [dr, dc] of directions) {
        let nr = r + dr, nc = c + dc, toFlip = [];
        while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === 3 - player) {
            toFlip.push([nr, nc]);
            nr += dr; nc += dc;
        }
        if (toFlip.length && nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc] === player) {
            for (const [fr, fc] of toFlip) board[fr][fc] = player;
        }
    }
}

function updateStatus() {
    const status = document.getElementById('status');
    const turnIndicator = document.getElementById('turn-indicator');
    const blackCount = board.flat().filter(x => x === BLACK).length;
    const whiteCount = board.flat().filter(x => x === WHITE).length;
    if (gameOver) {
        turnIndicator.innerHTML = '';
        if (blackCount > whiteCount) status.innerHTML = `<b>Game Over!</b> <span style="color:#fff;background:#222;padding:2px 8px;border-radius:12px;">Black wins</span> (${blackCount} - ${whiteCount})`;
        else if (whiteCount > blackCount) status.innerHTML = `<b>Game Over!</b> <span style="color:#222;background:#fff;padding:2px 8px;border-radius:12px;">White wins</span> (${whiteCount} - ${blackCount})`;
        else status.innerHTML = `<b>Game Over!</b> <span style="background:#888;padding:2px 8px;border-radius:12px;">It's a draw</span> (${blackCount} - ${whiteCount})`;
    } else {
        const player = currentPlayer === BLACK
            ? '<span style="color:#fff;background:#222;padding:2px 8px;border-radius:12px;font-weight:bold;">Black</span>'
            : '<span style="color:#222;background:#fff;padding:2px 8px;border-radius:12px;font-weight:bold;">White</span>';
        turnIndicator.innerHTML = `Next move: ${player}`;
        status.innerHTML = `<span id="turn-indicator">Next move: ${player}</span> | <span style="color:#fff;background:#222;padding:2px 8px;border-radius:12px;">Black: ${blackCount}</span> <span style="color:#222;background:#fff;padding:2px 8px;border-radius:12px;">White: ${whiteCount}</span>`;
    }
}

document.getElementById('restart').onclick = () => {
    initBoard();
    renderBoard();
};

initBoard();
renderBoard();
