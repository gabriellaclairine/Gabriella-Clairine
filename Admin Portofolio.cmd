@echo off
title Admin Portofolio
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"
netstat -ano | findstr /r /c:":5199 .*LISTENING" >nul && (
  start "" http://localhost:5199/admin/
  exit /b
)
echo Admin terbuka di browser. Tutup jendela ini kalau sudah selesai.
call npm run admin
pause
