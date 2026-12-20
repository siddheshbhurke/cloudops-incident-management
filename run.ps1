# CloudOps Incident Management - Start frontend and backend
# Run from the project root:
#   .\run.ps1

$ErrorActionPreference = "Stop"

$ProjectRoot = $PSScriptRoot
$BackendPath = Join-Path $ProjectRoot "server"
$FrontendPath = Join-Path $ProjectRoot "client"

function Test-ProjectFolder {
    param(
        [string]$Path,
        [string]$Name
    )

    if (-not (Test-Path -LiteralPath $Path -PathType Container)) {
        throw "$Name folder not found: $Path"
    }

    $PackageFile = Join-Path $Path "package.json"
    if (-not (Test-Path -LiteralPath $PackageFile -PathType Leaf)) {
        throw "package.json not found in $Name folder: $Path"
    }
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    throw "npm was not found. Install Node.js (which includes npm), then reopen PowerShell."
}

Test-ProjectFolder -Path $BackendPath -Name "Backend"
Test-ProjectFolder -Path $FrontendPath -Name "Frontend"

$BackendPackage = Get-Content -LiteralPath (Join-Path $BackendPath "package.json") -Raw | ConvertFrom-Json
$FrontendPackage = Get-Content -LiteralPath (Join-Path $FrontendPath "package.json") -Raw | ConvertFrom-Json

if (-not $BackendPackage.scripts.dev) {
    throw "The backend package.json does not define a 'dev' script."
}
if (-not $FrontendPackage.scripts.dev) {
    throw "The frontend package.json does not define a 'dev' script."
}

Write-Host "Starting CloudOps backend and frontend..." -ForegroundColor Cyan

# Each service runs in its own terminal window so logs remain visible.
$BackendCommand = "Set-Location -LiteralPath '$BackendPath'; npm run dev"
$FrontendCommand = "Set-Location -LiteralPath '$FrontendPath'; npm run dev"

Start-Process -FilePath "powershell.exe" -ArgumentList @(
    "-NoExit",
    "-ExecutionPolicy", "Bypass",
    "-Command", $BackendCommand
)

Start-Sleep -Seconds 2

Start-Process -FilePath "powershell.exe" -ArgumentList @(
    "-NoExit",
    "-ExecutionPolicy", "Bypass",
    "-Command", $FrontendCommand
)

Write-Host "Both startup commands have been launched." -ForegroundColor Green
Write-Host "Backend: http://localhost:5000"
Write-Host "Frontend: check the Vite URL shown in the frontend terminal (typically http://localhost:5173)."
