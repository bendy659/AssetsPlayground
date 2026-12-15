@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

title Asset Playground — Local Server

where node >nul 2>nul
if errorlevel 1 (
    echo [Ошибка] Node.js не найден в PATH. Установи Node.js и повтори запуск.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [Asset Playground] Устанавливаю зависимости ^(npm install^)...
    call npm install
    if errorlevel 1 (
        echo [Ошибка] Не удалось установить зависимости.
        pause
        exit /b 1
    )
)

echo.
echo ============================================================
echo   Asset Playground — Modrinth ^& CurseForge Icon Tester
echo ============================================================
echo   Запускаю локальный сервер и открываю страницу в браузере...
echo   Сервер автоматически выключится через ~4 сек после закрытия
echo   вкладки браузера ^(или при закрытии этого окна / Ctrl+C^).
echo ============================================================
echo.

set "PLAYGROUND_AUTO_SHUTDOWN=1"
node "%~dp0node_modules\vite\bin\vite.js" --host 127.0.0.1 --port 5199 --open

endlocal
