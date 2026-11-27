# Homebase / RENTIQ PowerShell Launcher
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "Starting Homebase / RENTIQ Full Stack Application" -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan

if (Test-Path "C:\Program Files\Android\Android Studio\jbr") {
    $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
}
$env:PATH = "$env:USERPROFILE\.tools\maven\bin;$env:USERPROFILE\.tools\node;$env:USERPROFILE\.local\bin;$env:JAVA_HOME\bin;$env:PATH"

$root = $PSScriptRoot

# Load local secrets/config from the gitignored root .env file
$envFile = Join-Path $root ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $name, $value = $line.Split("=", 2)
            [Environment]::SetEnvironmentVariable($name.Trim(), $value.Trim(), "Process")
        }
    }
}

Write-Host "[1/3] Starting Spring Boot Backend (Port 8080)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; `$env:JAVA_HOME='$env:JAVA_HOME'; `$env:PATH='$env:PATH'; `$env:PORT='8080'; mvn.cmd spring-boot:run `"-Dspring-boot.run.jvmArguments=-Xmx512m`""

$aiPython = "python"
$venvPython = Join-Path $root "ai-service\venv\Scripts\python.exe"
if (Test-Path $venvPython) { $aiPython = $venvPython }

Write-Host "[2/3] Starting FastAPI AI Service (Port 8000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\ai-service'; `$env:PATH='$env:PATH'; & '$aiPython' -m uvicorn app.main:app --host 0.0.0.0 --port 8000"

Write-Host "[3/3] Starting React Vite Frontend (Port 5173)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; `$env:PATH='$env:PATH'; npm.cmd run dev -- --host 0.0.0.0 --port 5173"

Start-Sleep -Seconds 4
Start-Process "http://localhost:5173"

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "All services started! Application opened in browser." -ForegroundColor Cyan
Write-Host "Frontend:    http://localhost:5173"
Write-Host "Backend API: http://localhost:8080"
Write-Host "AI Service:  http://localhost:8000"
Write-Host "====================================================" -ForegroundColor Cyan
