# start-services.ps1 - Launch all CortexAI microservices and frontend

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
if (Test-Path "$scriptDir\1.cortexAI") {
    $projectRoot = "$scriptDir\1.cortexAI"
} else {
    $projectRoot = $scriptDir
}

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "       Starting CortexAI System      " -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

# 1. Start Redis with Docker if available
if (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Host "[*] Starting Redis container (port 6379)..." -ForegroundColor Yellow
    docker compose -f "$projectRoot\backend\docker-compose.yml" up -d
} else {
    Write-Host "[!] Docker command not found. Ensure Redis is running on port 6379." -ForegroundColor Yellow
}

# 2. Microservices and Frontend
$services = @(
    @{ Name = "Gateway";  Path = "$projectRoot\backend\gateway";           Port = 8000 },
    @{ Name = "Auth";     Path = "$projectRoot\backend\services\auth";    Port = 8001 },
    @{ Name = "Chat";     Path = "$projectRoot\backend\services\chat";    Port = 8002 },
    @{ Name = "Agent";    Path = "$projectRoot\backend\services\agent";   Port = 8003 },
    @{ Name = "Billing";  Path = "$projectRoot\backend\services\billing"; Port = 8004 },
    @{ Name = "Frontend"; Path = "$projectRoot\frontend";                 Port = 5173 }
)

foreach ($svc in $services) {
    Write-Host "Launching $($svc.Name) on port $($svc.Port)..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$($svc.Path)'; Write-Host '--- $($svc.Name) Service (Port $($svc.Port)) ---' -ForegroundColor Cyan; npm run dev"
}

Write-Host "`nAll CortexAI services launched in separate windows!" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host "Gateway:  http://localhost:8000" -ForegroundColor Green
