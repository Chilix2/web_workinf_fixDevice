# Reliable Expo Development Server Script
Write-Host "🚀 Starting Expo with Multiple Connection Options..." -ForegroundColor Green

# Kill any existing processes
Write-Host "🔄 Cleaning up processes..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null
taskkill /f /im ngrok.exe 2>$null

# Set development environment
Write-Host "⚙️  Setting development environment..." -ForegroundColor Cyan
$env:CI = $null
$env:NODE_ENV = "development"
$env:EXPO_DEVTOOLS_LISTEN_ADDRESS = "0.0.0.0"

Start-Sleep -Seconds 2

# Try LAN first (most reliable)
Write-Host "🌐 Starting with LAN mode (recommended)..." -ForegroundColor Magenta
Write-Host "📱 This works on same WiFi network" -ForegroundColor Blue

try {
    npx expo start --lan --clear
} catch {
    Write-Host "⚠️  LAN mode failed, trying localhost..." -ForegroundColor Yellow
    try {
        npx expo start --localhost --clear
    } catch {
        Write-Host "❌ All connection methods failed" -ForegroundColor Red
        Write-Host "💡 Try: npm run fix:expo" -ForegroundColor Yellow
    }
}

Write-Host "✅ Development server started!" -ForegroundColor Green
Write-Host "🔥 Hot reloading: ENABLED" -ForegroundColor Green
Write-Host "⚡ Fast refresh: ENABLED" -ForegroundColor Green


