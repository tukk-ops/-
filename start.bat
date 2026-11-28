@echo off
title 心耕樹境 - Greenplace
cd /d "%~dp0"
echo ==============================================
echo 正在啟動「心耕樹境」本地開發伺服器...
echo ==============================================
start "" "http://localhost:3000"
npm run dev
pause
