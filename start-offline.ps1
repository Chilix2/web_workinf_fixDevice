# Offline Expo Development Server
Write-Host "🔌 Starting Offline Expo Server..." -ForegroundColor Green

# Kill existing processes
Write-Host "🔄 Cleaning up processes..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null

# Set offline environment
Write-Host "⚙️  Setting offline environment..." -ForegroundColor Cyan
$env:CI = $null
$env:NODE_ENV = "development"
$env:EXPO_OFFLINE = "1"
$env:EXPO_NO_TELEMETRY = "1"

# Get IP for manual entry
$ip = (ipconfig | Select-String 'IPv4.*192\.168' | Select-Object -First 1).ToString().Split(':')[1].Trim()

Write-Host "🔌 Starting in OFFLINE mode..." -ForegroundColor Magenta
Write-Host "📱 This works without internet connection" -ForegroundColor Blue
Write-Host "🌐 Manual URLs for Expo Go:" -ForegroundColor Cyan
Write-Host "   Primary: exp://$ip:8081" -ForegroundColor Yellow
Write-Host "   Backup:  http://$ip:8081" -ForegroundColor Yellow
Write-Host "   Local:   http://localhost:8081" -ForegroundColor Yellow

# Start offline server
npx expo start --offline --clear --port 8081

Write-Host "✅ Offline server running!" -ForegroundColor Green
Write-Host "📱 Use manual URL entry in Expo Go app" -ForegroundColor Cyan


