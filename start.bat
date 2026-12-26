@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js 24 or newer from https://nodejs.org & pause & exit /b 1)
if not exist node_modules call npm install --no-fund --no-audit || (pause & exit /b 1)
if not exist public\listening\l1.wav call npm run audio
start "" http://localhost:4321
node src/server.ts
pause
