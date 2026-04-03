@echo off
title Vite Frontend Manager
setlocal enabledelayedexpansion

:: 设置颜色 (9=淡蓝色, A=淡绿色, C=淡红色, E=黄色)
color 09

echo ======================================================
echo          SCIMANAGER FRONTEND STARTUP
echo ======================================================
echo.

:: 1. 检查 node_modules 是否存在
if not exist "node_modules\" (
    color 0E
    echo [!] Warning: node_modules not found.
    echo [*] Attempting to install dependencies...
    npm install
    if %errorlevel% neq 0 (
        color 0C
        echo [X] Error: npm install failed.
        pause
        exit /b
    )
)

:: 2. 检查完成后变换颜色
color 0A
echo [+] Environment: Ready
echo [+] Starting Vite server...
echo.
echo ------------------------------------------------------
echo  TIP: Press Ctrl+C to stop the server anytime.
echo ------------------------------------------------------
echo.

:: 3. 运行 vite (假设 package.json 中有 dev 脚本)
npm run dev

:: 如果正常退出，提示用户
echo.
echo [!] Server has stopped.
pause