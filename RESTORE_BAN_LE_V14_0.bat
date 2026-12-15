@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"

echo ============================================================================
echo [HIEPD5 V14.0] KHOI PHUC BAN LE AN TOAN (TAG: v14.0-ban-le-monograph-m2v3)
echo ============================================================================
echo.

echo [1/3] Dang cat giu thay doi tam thoi (git stash push -u)...
git stash push -u -m "auto-stash-before-restore-ban-le-v14.0"

echo [2/3] Dang dua nhanh main ve moc Ban Le V14.0 (backup/ban-le-v14.0)...
git checkout main
if errorlevel 1 (
    echo [LOI] Khong the chuyen sang nhanh main. Vui long kiem tra git status.
    pause
    exit /b 1
)
git reset --hard v14.0-ban-le-monograph-m2v3
echo [OK] Ma nguon Local da tro ve dung moc Ban Le V14.0.
echo.

set /p PUSH_CLOUD="[3/3] Ban co muon khoi phuc luon Cloud Production (hiepd5.com) ve V14.0 khong? (Y/N): "
if /i "%PUSH_CLOUD%"=="Y" (
    echo Dang dong bo moc Ban Le V14.0 len GitHub / Vercel...
    git push --force-with-lease origin main
    echo [HOAN TAT] Da khoi phuc ca Local va Cloud Production ve Ban Le V14.0!
) else (
    echo [AN TOAN] Chi khoi phuc tren may Local. Cloud Production giu nguyen.
)

echo.
pause
endlocal
