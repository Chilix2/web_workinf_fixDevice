# Dedicated Expo Go Mobile Server
Write-Host "📱 Starting Dedicated Expo Go Server..." -ForegroundColor Green

# Kill existing processes to avoid conflicts
Write-Host "🔄 Cleaning up existing processes..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null
taskkill /f /im ngrok.exe 2>$null

# Wait for cleanup
Start-Sleep -Seconds 3

# Set optimal environment for mobile
Write-Host "⚙️  Setting mobile-optimized environment..." -ForegroundColor Cyan
$env:CI = $null
$env:NODE_ENV = "development"
$env:EXPO_DEVTOOLS_LISTEN_ADDRESS = "0.0.0.0"
$env:EXPO_USE_FAST_RESOLVER = "1"
$env:REACT_NATIVE_PACKAGER_HOSTNAME = "192.168.2.118"

# Get network info
Write-Host "🌐 Network Information:" -ForegroundColor Magenta
$ip = (ipconfig | Select-String 'IPv4.*192\.168' | Select-Object -First 1).ToString().Split(':')[1].Trim()
Write-Host "   Computer IP: $ip" -ForegroundColor White
Write-Host "   Mobile URL: exp://$ip:8081" -ForegroundColor Yellow

# Start server with mobile-specific settings
Write-Host "🚀 Starting Expo Go optimized server..." -ForegroundColor Green
Write-Host "📱 This server is specifically configured for mobile devices" -ForegroundColor Blue

try {
    # Try localhost first (most reliable for Expo Go)
    Write-Host "🔄 Attempting localhost mode (best for Expo Go)..." -ForegroundColor Cyan
    npx expo start --localhost --clear --port 8081
} catch {
    Write-Host "⚠️  Localhost failed, trying LAN mode..." -ForegroundColor Yellow
    try {
        npx expo start --lan --clear --port 8081
    } catch {
        Write-Host "⚠️  LAN failed, trying offline mode..." -ForegroundColor Yellow
        npx expo start --offline --clear --port 8081
    }
}

Write-Host "✅ Expo Go server started!" -ForegroundColor Green
Write-Host "📱 Mobile Access Instructions:" -ForegroundColor Cyan
Write-Host "   1. Install Expo Go from App Store/Play Store" -ForegroundColor White
Write-Host "   2. Connect phone to SAME WiFi network" -ForegroundColor White
Write-Host "   3. Open Expo Go app (NOT phone camera)" -ForegroundColor White
Write-Host "   4. Scan QR code OR enter manually: exp://$ip:8081" -ForegroundColor Yellow
Write-Host "   5. If still fails, try: http://$ip:8081" -ForegroundColor Yellow


