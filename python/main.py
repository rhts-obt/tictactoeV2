"""
Tic-Tac-Toe Console Game - Python Version
Untuk latihan logika pemrograman murni
"""
import os
import random

# ==================== CONSTANTS ====================
WIN_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],  # Horizontal
    [0, 3, 6], [1, 4, 7], [2, 5, 8],  # Vertical
    [0, 4, 8], [2, 4, 6]              # Diagonal
]

# ==================== UTILITY FUNCTIONS ====================
def clear_screen():
    """Membersihkan layar console"""
    os.system('cls' if os.name == 'nt' else 'clear')

def parse_input(user_input):
    """Convert input seperti 'A1' menjadi index (0-8)"""
    user_input = user_input.upper().strip()
    if len(user_input) != 2:
        return -1
    
    row_char = user_input[0]
    col_char = user_input[1]
    
    if row_char not in 'ABC' or col_char not in '123':
        return -1
    
    row = ord(row_char) - ord('A')  # A=0, B=1, C=2
    col = int(col_char) - 1         # 1=0, 2=1, 3=2
    
    return row * 3 + col

# ==================== DISPLAY FUNCTIONS ====================
def display_main_menu():
    """Menampilkan menu utama"""
    clear_screen()
    print("+======================================+")
    print("|          TIC TAC TOE                 |")
    print("+======================================+")
    print("|                                      |")
    print("|   [1] Play vs Friend (PvP)           |")
    print("|   [2] Play vs Computer (PvC)         |")
    print("|   [3] Exit                           |")
    print("|                                      |")
    print("+======================================+")

def display_board(board, score_x, score_o, mode, current_player, winning_combo=None):
    """Menampilkan papan permainan"""
    clear_screen()
    mode_str = "PvP" if mode == 1 else "vs Bot"
    print("======================================")
    print(f"  Mode: {mode_str}  |  Skor -> X: {score_x}  O: {score_o}")
    print("======================================")
    print()
    print(f"  Giliran: Player {current_player}")
    print()
    print("       1   2   3")
    print("     +---+---+---+")
    
    for row in range(3):
        row_label = chr(ord('A') + row)
        cells = []
        for col in range(3):
            idx = row * 3 + col
            cell = board[idx] if board[idx] != ' ' else ' '
            # Highlight winning cells
            if winning_combo and idx in winning_combo:
                cells.append(f"[{cell}]")
            else:
                cells.append(f" {cell} ")
        
        print(f"   {row_label} |{cells[0]}|{cells[1]}|{cells[2]}|")
        
        if row < 2:
            print("     +---+---+---+")
    
    print("     +---+---+---+")
    print()

def display_game_over(winner, is_draw):
    """Menampilkan layar game over"""
    print()
    if is_draw:
        print("  === SERI! ===")
    else:
        print(f"  === PLAYER {winner} MENANG! ===")
    print()
    print("  [1] Main Lagi")
    print("  [2] Kembali ke Menu")

# ==================== GAME LOGIC ====================
def check_winner(board):
    """Mengecek apakah ada pemenang"""
    for combo in WIN_COMBOS:
        a, b, c = combo
        if board[a] == board[b] == board[c] != ' ':
            return board[a], combo
    return None, None

def is_draw(board):
    """Mengecek apakah seri (papan penuh tanpa pemenang)"""
    return ' ' not in board

def get_empty_cells(board):
    """Mendapatkan list index sel kosong"""
    return [i for i, cell in enumerate(board) if cell == ' ']

def computer_move(board):
    """AI sederhana: pilih sel kosong secara random"""
    empty = get_empty_cells(board)
    if empty:
        return random.choice(empty)
    return -1

# ==================== GAME LOOP ====================
def play_game(mode):
    """Main game loop"""
    board = [' '] * 9
    current_player = 'X'
    score_x = 0
    score_o = 0
    
    while True:
        # Display board
        display_board(board, score_x, score_o, mode, current_player)
        
        # Get move
        if mode == 2 and current_player == 'O':
            # Computer's turn
            print("  Computer sedang berpikir...")
            move = computer_move(board)
            import time
            time.sleep(0.5)
        else:
            # Human's turn
            while True:
                user_input = input("  Masukkan posisi (contoh: A1, B2): ")
                move = parse_input(user_input)
                
                if move == -1:
                    print("  [X] Input tidak valid! Gunakan format: A1, B2, C3")
                    continue
                
                if board[move] != ' ':
                    print("  [X] Kotak sudah terisi! Pilih yang lain.")
                    continue
                
                break
        
        # Make move
        board[move] = current_player
        
        # Check winner
        winner, winning_combo = check_winner(board)
        if winner:
            display_board(board, score_x, score_o, mode, current_player, winning_combo)
            if winner == 'X':
                score_x += 1
            else:
                score_o += 1
            display_game_over(winner, False)
            
            choice = input("  Pilih (1-2): ")
            if choice == '1':
                board = [' '] * 9
                current_player = 'X'
                continue
            else:
                return
        
        # Check draw
        if is_draw(board):
            display_board(board, score_x, score_o, mode, current_player)
            display_game_over(None, True)
            
            choice = input("  Pilih (1-2): ")
            if choice == '1':
                board = [' '] * 9
                current_player = 'X'
                continue
            else:
                return
        
        # Switch player
        current_player = 'O' if current_player == 'X' else 'X'

# ==================== MAIN ====================
def main():
    """Entry point"""
    while True:
        display_main_menu()
        choice = input("Pilih menu (1-3): ")
        
        if choice == '1':
            play_game(1)  # PvP
        elif choice == '2':
            play_game(2)  # PvC
        elif choice == '3':
            clear_screen()
            print("Terima kasih sudah bermain!")
            break
        else:
            print("Pilihan tidak valid!")
            input("Tekan Enter untuk lanjut...")

if __name__ == "__main__":
    main()
