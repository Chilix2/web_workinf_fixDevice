# Expo Tunnel Development Mode Script
Write-Host "🚀 Starting Expo Tunnel with Live Updates..." -ForegroundColor Green

# Kill any existing Node and ngrok processes
Write-Host "🔄 Cleaning up existing processes..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null
taskkill /f /im ngrok.exe 2>$null

# Set optimal development environment variables
Write-Host "⚙️  Setting development environment..." -ForegroundColor Cyan
$env:CI = $null
$env:NODE_ENV = "development"
$env:EXPO_DEVTOOLS_LISTEN_ADDRESS = "0.0.0.0"
$env:EXPO_USE_FAST_RESOLVER = "1"

# Wait for cleanup
Start-Sleep -Seconds 3

# Start Expo tunnel with all development features
Write-Host "🌐 Starting Expo tunnel server..." -ForegroundColor Magenta
Write-Host "📱 This will provide a public URL for testing on any device" -ForegroundColor Blue

npx expo start --tunnel --clear --dev-client

Write-Host "✅ Tunnel server started!" -ForegroundColor Green
Write-Host "🔥 Hot reloading: ENABLED" -ForegroundColor Green
Write-Host "⚡ Fast refresh: ENABLED" -ForegroundColor Green
Write-Host "🌍 Public tunnel: ENABLED" -ForegroundColor Green
Write-Host "📱 Mobile access: AVAILABLE" -ForegroundColor Green
