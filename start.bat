@echo off
title Homebase / RENTIQ Launcher
echo ====================================================
echo Starting Homebase / RENTIQ Full Stack Application
echo ====================================================

if exist "C:\Program Files\Android\Android Studio\jbr" (
    set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
)
set "PATH=%USERPROFILE%\.tools\maven\bin;%USERPROFILE%\.tools\node;%USERPROFILE%\.local\bin;%JAVA_HOME%\bin;%PATH%"

rem Load local secrets/config from the gitignored root .env file
if exist "%~dp0.env" (
    for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%~dp0.env") do (
        if not "%%~A"=="" set "%%~A=%%~B"
    )
)

echo [1/3] Starting Spring Boot Backend on port 8080...
start "Homebase Backend (8080)" cmd /k "cd /d ""%~dp0backend"" && set PORT=8080&& mvn.cmd spring-boot:run ""-Dspring-boot.run.jvmArguments=-Xmx512m"""

set "AI_PY=python"
if exist "%~dp0ai-service\venv\Scripts\python.exe" set "AI_PY=.\venv\Scripts\python.exe"

echo [2/3] Starting FastAPI AI Service on port 8000...
start "Homebase AI Service (8000)" cmd /k "cd /d ""%~dp0ai-service"" && %AI_PY% -m uvicorn app.main:app --host 0.0.0.0 --port 8000"

echo [3/3] Starting React Vite Frontend on port 5173...
start "Homebase Frontend (5173)" cmd /k "cd /d ""%~dp0frontend"" && npm.cmd run dev -- --host 0.0.0.0 --port 5173"

echo Waiting for services to initialize...
timeout /t 4 /nobreak >nul

echo Opening application in browser...
start http://localhost:5173

echo ====================================================
echo All services launched!
echo Frontend: http://localhost:5173
echo Backend API: http://localhost:8080
echo AI Service: http://localhost:8000
echo ====================================================
