@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ====================================================================
echo   HIEPD5.COM V5.0 SACRED-GEOMETRY x BILINGUAL LEAN (LOCAL :5188)
echo ====================================================================
netstat -ano -p tcp | findstr /R /C:":5188 .*LISTENING" >nul 2>&1
if %errorlevel%==0 (
    echo [INFO] Cong :5188 dang chay san! Dang mo trinh duyet...
    echo   - Trang chu: http://localhost:5188/
    echo   - MapSKP:    http://localhost:5188/mapskp/
    start "" "http://localhost:5188/"
    timeout /t 2 >nul
    exit /b 0
)
start "" "http://localhost:5188/"
call npm run dev -- --force
pause
