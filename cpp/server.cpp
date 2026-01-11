/**
 * Tic-Tac-Toe HTTP API Server
 * Simple HTTP server using Windows Sockets
 * Compile: g++ -o server.exe server.cpp -lws2_32
 */

#include <cstdlib>
#include <ctime>
#include <fstream>
#include <iostream>
#include <map>
#include <sstream>
#include <string>

#ifdef _WIN32
#include <winsock2.h>
#include <ws2tcpip.h>
#pragma comment(lib, "ws2_32.lib")
typedef int socklen_t;
#else
#include <netinet/in.h>
#include <sys/socket.h>
#include <unistd.h>
#define SOCKET int
#define INVALID_SOCKET -1
#define SOCKET_ERROR -1
#define closesocket close
#endif

using namespace std;

// ==================== GAME STATE ====================
char board[9] = {' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '};
char currentPlayer = 'X';
int scoreX = 0;
int scoreO = 0;
string gameMode = "pvp";
string difficulty = "medium"; // easy, medium, hard

const int WIN_COMBOS[8][3] = {{0, 1, 2}, {3, 4, 5}, {6, 7, 8}, {0, 3, 6},
                              {1, 4, 7}, {2, 5, 8}, {0, 4, 8}, {2, 4, 6}};

// ==================== GAME LOGIC ====================
string getBoardJson() {
  stringstream ss;
  ss << "[";
  for (int i = 0; i < 9; i++) {
    ss << "\"" << (board[i] == ' ' ? "" : string(1, board[i])) << "\"";
    if (i < 8)
      ss << ",";
  }
  ss << "]";
  return ss.str();
}

int checkWinner(char b[]) {
  for (int i = 0; i < 8; i++) {
    int r1 = WIN_COMBOS[i][0];
    int r2 = WIN_COMBOS[i][1];
    int r3 = WIN_COMBOS[i][2];
    if (b[r1] != ' ' && b[r1] == b[r2] && b[r2] == b[r3]) {
      return i; // Return combo index
    }
  }
  return -1;
}

// Overload for global board
int checkWinner() { return checkWinner(board); }

char getWinnerChar(char b[]) {
  int idx = checkWinner(b);
  if (idx != -1)
    return b[WIN_COMBOS[idx][0]];
  return ' ';
}

bool isDraw(char b[]) {
  for (int i = 0; i < 9; i++) {
    if (b[i] == ' ')
      return false;
  }
  return true;
}

// Overload for global board
bool isDraw() { return isDraw(board); }

// Minimax Algorithm
int minimax(char b[], int depth, bool isMaximizing) {
  char result = getWinnerChar(b);
  if (result == 'O')
    return 10 - depth;
  if (result == 'X')
    return depth - 10;
  if (isDraw(b))
    return 0;

  if (isMaximizing) {
    int bestScore = -1000;
    for (int i = 0; i < 9; i++) {
      if (b[i] == ' ') {
        b[i] = 'O';
        int score = minimax(b, depth + 1, false);
        b[i] = ' ';
        bestScore = max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    int bestScore = 1000;
    for (int i = 0; i < 9; i++) {
      if (b[i] == ' ') {
        b[i] = 'X';
        int score = minimax(b, depth + 1, true);
        b[i] = ' ';
        bestScore = min(score, bestScore);
      }
    }
    return bestScore;
  }
}

int getBestMove() {
  int bestScore = -1000;
  int move = -1;

  // Create a temporary board copy
  char tempBoard[9];
  for (int i = 0; i < 9; i++)
    tempBoard[i] = board[i];

  for (int i = 0; i < 9; i++) {
    if (tempBoard[i] == ' ') {
      tempBoard[i] = 'O';
      int score = minimax(tempBoard, 0, false);
      tempBoard[i] = ' ';

      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

int getRandomMove() {
  int emptyCells[9];
  int count = 0;
  for (int i = 0; i < 9; i++) {
    if (board[i] == ' ') {
      emptyCells[count++] = i;
    }
  }
  if (count == 0)
    return -1;
  return emptyCells[rand() % count];
}

int getComputerMove() {
  // Difficulty Logic
  if (difficulty == "easy") {
    // 80% random, 20% best
    if (rand() % 10 < 8)
      return getRandomMove();
    else
      return getBestMove();
  } else if (difficulty == "medium") {
    // 40% random, 60% best
    if (rand() % 10 < 4)
      return getRandomMove();
    else
      return getBestMove();
  } else {
    // Hard: Always best (Minimax)
    // Add small randomness to opening to vary games slightly if multiple best
    // moves exist But for strict minimax, just return best. Optimization: if
    // center is empty, take it (saves recursion)
    if (board[4] == ' ')
      return 4;
    return getBestMove();
  }
}

void resetGame() {
  for (int i = 0; i < 9; i++)
    board[i] = ' ';
  currentPlayer = 'X';
}

void resetScore() {
  scoreX = 0;
  scoreO = 0;
}

// ==================== HTTP HELPERS ====================
string getContentType(const string &path) {
  if (path.find(".html") != string::npos)
    return "text/html";
  if (path.find(".css") != string::npos)
    return "text/css";
  if (path.find(".js") != string::npos)
    return "application/javascript";
  if (path.find(".json") != string::npos)
    return "application/json";
  if (path.find(".mp3") != string::npos)
    return "audio/mpeg";
  if (path.find(".wav") != string::npos)
    return "audio/wav";
  return "text/plain";
}

string readFile(const string &path) {
  ifstream file(path, ios::binary);
  if (!file.is_open())
    return "";
  stringstream buffer;
  buffer << file.rdbuf();
  return buffer.str();
}

string buildResponse(int statusCode, const string &contentType,
                     const string &body) {
  stringstream response;
  string statusText = (statusCode == 200)   ? "OK"
                      : (statusCode == 404) ? "Not Found"
                                            : "Internal Server Error";

  response << "HTTP/1.1 " << statusCode << " " << statusText << "\r\n";
  response << "Content-Type: " << contentType << "\r\n";
  response << "Content-Length: " << body.length() << "\r\n";
  response << "Access-Control-Allow-Origin: *\r\n";
  response << "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n";
  response << "Access-Control-Allow-Headers: Content-Type\r\n";
  response << "Connection: close\r\n";
  response << "\r\n";
  response << body;

  return response.str();
}

string buildJsonResponse(const string &json) {
  return buildResponse(200, "application/json", json);
}

// ==================== API HANDLERS ====================
string handleApiState() {
  int winCombo = checkWinner();
  char winner = ' ';
  string comboJson = "null";

  if (winCombo >= 0) {
    winner = board[WIN_COMBOS[winCombo][0]];
    stringstream ss;
    ss << "[" << WIN_COMBOS[winCombo][0] << "," << WIN_COMBOS[winCombo][1]
       << "," << WIN_COMBOS[winCombo][2] << "]";
    comboJson = ss.str();
  }

  stringstream json;
  json << "{";
  json << "\"board\":" << getBoardJson() << ",";
  json << "\"currentPlayer\":\"" << currentPlayer << "\",";
  json << "\"scoreX\":" << scoreX << ",";
  json << "\"scoreO\":" << scoreO << ",";
  json << "\"gameMode\":\"" << gameMode << "\",";
  json << "\"difficulty\":\"" << difficulty << "\",";
  json << "\"winner\":"
       << (winner != ' ' ? "\"" + string(1, winner) + "\"" : "null") << ",";
  json << "\"winCombo\":" << comboJson << ",";
  json << "\"isDraw\":" << (isDraw() && winCombo < 0 ? "true" : "false");
  json << "}";

  return buildJsonResponse(json.str());
}

string handleApiMove(int index) {
  if (index < 0 || index > 8 || board[index] != ' ') {
    return buildJsonResponse("{\"success\":false,\"error\":\"Invalid move\"}");
  }

  board[index] = currentPlayer;

  int winCombo = checkWinner();
  if (winCombo >= 0) {
    if (currentPlayer == 'X')
      scoreX++;
    else
      scoreO++;
    return handleApiState();
  }

  if (!isDraw()) {
    currentPlayer = (currentPlayer == 'X') ? 'O' : 'X';
  }

  return handleApiState();
}

string handleApiComputerMove() {
  if (currentPlayer != 'O' || gameMode != "pvc") {
    return buildJsonResponse(
        "{\"success\":false,\"error\":\"Not computer turn\"}");
  }

  int move = getComputerMove();
  if (move == -1) {
    return buildJsonResponse(
        "{\"success\":false,\"error\":\"No moves available\"}");
  }

  return handleApiMove(move);
}

string handleApiReset() {
  resetGame();
  return handleApiState();
}

string handleApiSetMode(const string &mode, const string &diff) {
  gameMode = mode;
  if (!diff.empty())
    difficulty = diff;
  resetGame();
  resetScore();
  return handleApiState();
}

// ==================== REQUEST PARSER ====================
void parseRequest(const string &request, string &method, string &path,
                  string &body) {
  istringstream stream(request);
  stream >> method >> path;

  // Find body after empty line
  size_t bodyStart = request.find("\r\n\r\n");
  if (bodyStart != string::npos) {
    body = request.substr(bodyStart + 4);
  }
}

string getQueryParam(const string &path, const string &param) {
  size_t pos = path.find(param + "=");
  if (pos == string::npos)
    return "";

  size_t start = pos + param.length() + 1;
  size_t end = path.find("&", start);
  if (end == string::npos)
    end = path.length();

  return path.substr(start, end - start);
}

// ==================== REQUEST HANDLER ====================
string handleRequest(const string &request) {
  string method, path, body;
  parseRequest(request, method, path, body);

  cout << method << " " << path << endl;

  // Handle OPTIONS (CORS preflight)
  if (method == "OPTIONS") {
    return buildResponse(200, "text/plain", "");
  }

  // API Routes
  if (path.find("/api/") == 0) {
    if (path == "/api/state") {
      return handleApiState();
    }
    if (path.find("/api/move") == 0) {
      string indexStr = getQueryParam(path, "index");
      int index = atoi(indexStr.c_str());
      return handleApiMove(index);
    }
    if (path == "/api/computer-move") {
      return handleApiComputerMove();
    }
    if (path == "/api/reset") {
      return handleApiReset();
    }
    if (path.find("/api/set-mode") == 0) {
      string mode = getQueryParam(path, "mode");
      string diff = getQueryParam(path, "difficulty");
      return handleApiSetMode(mode, diff);
    }
    return buildResponse(404, "application/json", "{\"error\":\"Not found\"}");
  }

  // Static Files - try ./web first (Docker), then ../web (local Windows)
  string filePath = "./web";
  string testPath = filePath + "/index_cpp.html";
  ifstream testFile(testPath);
  if (!testFile.is_open()) {
    filePath = "../web"; // Fallback for local development
  }
  testFile.close();

  if (path == "/") {
    filePath += "/index_cpp.html";
  } else {
    filePath += path;
  }

  string content = readFile(filePath);
  if (content.empty()) {
    return buildResponse(404, "text/html", "<h1>404 Not Found</h1>");
  }

  return buildResponse(200, getContentType(filePath), content);
}

// ==================== MAIN SERVER ====================
int main() {
  srand(time(0));

  // Get port from environment (for Railway/cloud hosting) or default to 8080
  int port = 8080;
  char *portEnv = getenv("PORT");
  if (portEnv != nullptr) {
    port = atoi(portEnv);
  }

#ifdef _WIN32
  WSADATA wsaData;
  if (WSAStartup(MAKEWORD(2, 2), &wsaData) != 0) {
    cerr << "WSAStartup failed" << endl;
    return 1;
  }
#endif

  SOCKET serverSocket = socket(AF_INET, SOCK_STREAM, 0);
  if (serverSocket == INVALID_SOCKET) {
    cerr << "Socket creation failed" << endl;
    return 1;
  }

  // Allow reuse of address
  int opt = 1;
  setsockopt(serverSocket, SOL_SOCKET, SO_REUSEADDR, (char *)&opt, sizeof(opt));

  sockaddr_in serverAddr;
  serverAddr.sin_family = AF_INET;
  serverAddr.sin_addr.s_addr = INADDR_ANY;
  serverAddr.sin_port = htons(port);

  if (bind(serverSocket, (sockaddr *)&serverAddr, sizeof(serverAddr)) ==
      SOCKET_ERROR) {
    cerr << "Bind failed" << endl;
    closesocket(serverSocket);
    return 1;
  }

  if (listen(serverSocket, 10) == SOCKET_ERROR) {
    cerr << "Listen failed" << endl;
    closesocket(serverSocket);
    return 1;
  }

  cout << "========================================" << endl;
  cout << "  Tic-Tac-Toe Server Running!" << endl;
  cout << "  Port: " << port << endl;
  cout << "  Open: http://localhost:" << port << endl;
  cout << "  Press Ctrl+C to stop" << endl;
  cout << "========================================" << endl;

  while (true) {
    sockaddr_in clientAddr;
    socklen_t clientLen = sizeof(clientAddr);
    SOCKET clientSocket =
        accept(serverSocket, (sockaddr *)&clientAddr, &clientLen);

    if (clientSocket == INVALID_SOCKET) {
      continue;
    }

    char buffer[4096] = {0};
    recv(clientSocket, buffer, sizeof(buffer) - 1, 0);

    string request(buffer);
    string response = handleRequest(request);

    send(clientSocket, response.c_str(), response.length(), 0);
    closesocket(clientSocket);
  }

  closesocket(serverSocket);

#ifdef _WIN32
  WSACleanup();
#endif

  return 0;
}
