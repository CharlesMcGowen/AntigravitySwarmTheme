param(
    [string]$Theme = "plasma-cuttlefish",
    [switch]$Restore
)

$ErrorActionPreference = "Stop"

$TargetDir = Join-Path $env:USERPROFILE ".gemini\antigravity\builtin\skills\native_swarm"
$TargetLogo = Join-Path $TargetDir "logo.svg"
$BackupLogo = Join-Path $TargetDir "logo.svg.bak"

if (-not (Test-Path $TargetDir)) {
    Write-Error "Antigravity native_swarm directory not found at: $TargetDir"
}

if ($Restore) {
    if (-not (Test-Path $BackupLogo)) {
        Write-Error "No backup found at: $BackupLogo"
    }
    Copy-Item $BackupLogo $TargetLogo -Force
    Write-Host "Restored original /swarm icon from $BackupLogo"
    exit 0
}

$ThemeLogo = Join-Path $PSScriptRoot "themes\$Theme\logo.svg"
if (-not (Test-Path $ThemeLogo)) {
    Write-Error "Theme '$Theme' not found at: $ThemeLogo"
}

if ((Test-Path $TargetLogo) -and -not (Test-Path $BackupLogo)) {
    Copy-Item $TargetLogo $BackupLogo -Force
    Write-Host "Backed up original icon to $BackupLogo"
}

Copy-Item $ThemeLogo $TargetLogo -Force
Write-Host "Installed '$Theme' /swarm icon to $TargetLogo"
