# Development mode startup script
Write-Host "🚀 Starting Expo in Development Mode..." -ForegroundColor Green

# Ensure CI mode is disabled
$env:CI = $null
$env:NODE_ENV = "development"

# Kill any existing Node processes
Write-Host "🔄 Cleaning up existing processes..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null

# Wait a moment for cleanup
Start-Sleep -Seconds 2

# Start Expo development server
Write-Host "🌐 Starting Expo development server..." -ForegroundColor Cyan
npx expo start --web --clear

Write-Host "✅ Development server started!" -ForegroundColor Green
Write-Host "🔥 Hot reloading is enabled" -ForegroundColor Green
Write-Host "⚡ Fast refresh is enabled" -ForegroundColor Green


