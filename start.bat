@echo off
title Mudassir Zia Shop - Local Server
cd /d "%~dp0"
echo.
echo  Starting local server for Mudassir Zia Premium Shop...
echo  Open this URL in your browser:
echo.
echo    http://localhost:3000
echo.
echo  Press Ctrl+C to stop the server.
echo.
npx --yes serve -l 3000
