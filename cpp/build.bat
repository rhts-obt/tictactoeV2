@echo off
echo ========================================
echo   Compiling Tic-Tac-Toe Server...
echo ========================================
echo.

g++ -o server.exe server.cpp -lws2_32 -static

if %ERRORLEVEL% EQU 0 (
    echo.
    echo [SUCCESS] server.exe compiled successfully!
    echo.
    echo To run the server:
    echo   1. Run: server.exe
    echo   2. Open browser: http://localhost:8080
    echo.
) else (
    echo.
    echo [ERROR] Compilation failed!
    echo Make sure g++ is installed and in PATH
    echo.
)

pause
