@echo off
color 0A
title Lancement de JamaaStore

echo ===================================================
echo     Demarrage du Serveur JamaaStore (Production)
echo ===================================================
echo.

echo [1] Fermeture des anciens processus (si existants)...
taskkill /F /IM python.exe /T >nul 2>&1
taskkill /F /IM nginx-1.24.0/nginx.exe /T >nul 2>&1
taskkill /F /IM cloudflared32.exe /T >nul 2>&1

echo [2] Demarrage de Waitress (Backend Flask)...
start /B python run_prod.py > waitress.log 2>&1

echo [3] Demarrage de Nginx (Reverse Proxy Frontend)...
cd nginx-1.24.0
start "" nginx.exe
cd ..

echo [4] Demarrage du tunnel Cloudflare (Lien Public)...
start /B cloudflared32.exe tunnel --url http://localhost:8080 > tunnel.log 2>&1

echo.
echo Veuillez patienter 5 secondes pour la generation du lien public...
timeout /t 5 /nobreak >nul

echo.
echo ===================================================
echo ✅ TOUT EST PRET ! 
echo ===================================================
echo Votre nouveau lien internet public temporaire est :
echo.
powershell -Command "Select-String -Path tunnel.log -Pattern 'https://.*trycloudflare\.com' | ForEach-Object { $_.Matches.Value }"
echo.
echo Gardez cette fenetre ouverte pour que le site reste en ligne.
echo Appuyez sur une touche pour arreter tous les serveurs et fermer.
pause >nul

echo Arret en cours...
taskkill /F /IM python.exe /T >nul 2>&1
taskkill /F /IM nginx.exe /T >nul 2>&1
taskkill /F /IM cloudflared32.exe /T >nul 2>&1
echo C'est bon, a la prochaine !
timeout /t 2 >nul
