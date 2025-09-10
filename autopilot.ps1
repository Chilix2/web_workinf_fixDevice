# --- Designers Design AUTOPILOT (Windows, Expo SDK 53) ---
$ErrorActionPreference = "SilentlyContinue"

# 0) Non-interactive & stable env for unattended runs
setx EXPO_NO_INTERACTIVE 1 | Out-Null
setx CI 1 | Out-Null
$env:EXPO_NO_INTERACTIVE = "1"
$env:CI = "1"
$env:NODE_OPTIONS = "--max-old-space-size=4096"

Write-Host "[Autopilot] Setting up environment variables..." -ForegroundColor Green

# 1) Kill stale node/ports that cause "connecting…" + timeouts
Write-Host "[Autopilot] Cleaning up stale processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
npx kill-port 8081 19000 19001 19002 | Out-Null

# 2) Align versions to what Expo Go expects (prevents handshake weirdness)
#    This uses Expo's resolver to install the exact SDK 53-compatible versions.
Write-Host "[Autopilot] Installing/updating Expo dependencies..." -ForegroundColor Yellow
npx expo install expo expo-router expo-system-ui @react-native-async-storage/async-storage

# 3) Clear caches that often break QR sessions
Write-Host "[Autopilot] Clearing caches..." -ForegroundColor Yellow
Remove-Item -Recurse -Force .expo -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:TEMP\metro-cache" -ErrorAction SilentlyContinue

# 4) Add inbound firewall rules once (no prompts)
Write-Host "[Autopilot] Configuring firewall rules..." -ForegroundColor Yellow
netsh advfirewall firewall add rule name="Expo Metro 8081" dir=in action=allow protocol=TCP localport=8081 | Out-Null
netsh advfirewall firewall add rule name="Expo Dev 19000" dir=in action=allow protocol=TCP localport=19000 | Out-Null
netsh advfirewall firewall add rule name="Expo Dev 19001" dir=in action=allow protocol=TCP localport=19001 | Out-Null
netsh advfirewall firewall add rule name="Expo DevTools 19002" dir=in action=allow protocol=TCP localport=19002 | Out-Null

# 5) Launch Expo in the most reliable host mode for Windows→iPhone
#    Tunnel skips LAN/firewall issues and won't prompt you.
#    Write logs so you can check in the morning.
New-Item -ItemType Directory -Force -Path .expo | Out-Null
$logPath = ".\.expo\autopilot.log"

Write-Host "[Autopilot] Running dependency health check..." -ForegroundColor Yellow
# Optional: quick dependency health check (auto-fixes only, no prompts)
npx expo doctor --fix-dependencies | Tee-Object -FilePath $logPath

Write-Host "[Autopilot] Starting Expo Dev Server with tunnel mode..." -ForegroundColor Green
Write-Host "[Autopilot] Logs will be saved to: $logPath" -ForegroundColor Cyan
Write-Host "[Autopilot] Press Ctrl+C to stop the autopilot" -ForegroundColor Red

# Start (tunnel + cache clear). If it exits for any reason, auto-restart.
$restartCount = 0
while ($true) {
  $restartCount++
  Write-Host "`n[Autopilot] Starting Expo Dev Server with --tunnel -c (Attempt #$restartCount)" -ForegroundColor Green
  try {
    npx expo start --tunnel -c 2>&1 | Tee-Object -FilePath $logPath
  } catch {
    Write-Warning "[Autopilot] Expo exited with error. Restarting in 5s..."
  }
  Write-Warning "[Autopilot] Expo exited. Restarting in 5s..."
  Start-Sleep -Seconds 5
}

