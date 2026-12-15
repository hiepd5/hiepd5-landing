@echo off
chcp 65001 >nul
setlocal
set "SCRIPT_PATH=%~dp0..\..\00_COMMAND_CENTER\mapskp_seo_team\home_monograph_cli.py"
echo [HD5] Dong bo MapSKP + RenSKP (.rbz) & metadata HiggSKP VIP len hiepd5.com...
python -X utf8 "%SCRIPT_PATH%" sync-releases
if errorlevel 1 (
  echo [LOI] Dong bo hoac kiem dinh that bai. Vui long xem log phia tren.
  pause
  exit /b 1
)
echo [OK] Da cap nhat /downloads/{MapSKP,RenSkp}_for_SketchUp.rbz, giu HiggSKP qua Zalo VIP va dat audit 100/100!
pause
