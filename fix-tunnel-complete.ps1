# Complete Tunnel Fix Script
Write-Host "🔧 Complete Tunnel Fix - Multiple Solutions" -ForegroundColor Green

# Kill all processes
Write-Host "🔄 Cleaning up all processes..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null
taskkill /f /im ngrok.exe 2>$null

# Set environment
$env:CI = $null
$env:NODE_ENV = "development"

Write-Host "🎯 Trying Solution 1: Expo Tunnel with timeout fix..." -ForegroundColor Cyan
try {
    # Try with increased timeout
    $env:EXPO_TUNNEL_TIMEOUT = "60000"
    timeout 30 npx expo start --tunnel --clear --port 19001
} catch {
    Write-Host "❌ Solution 1 failed" -ForegroundColor Red
}

Write-Host "🎯 Trying Solution 2: Direct ngrok tunnel..." -ForegroundColor Cyan
try {
    # Start Metro on localhost first
    Start-Job -ScriptBlock { npx expo start --localhost --port 8082 }
    Start-Sleep -Seconds 10
    
    # Then tunnel it with ngrok
    ngrok http 8082
} catch {
    Write-Host "❌ Solution 2 failed" -ForegroundColor Red
}

Write-Host "🎯 Solution 3: Use LAN + Manual Mobile Setup" -ForegroundColor Magenta
Write-Host "✅ RECOMMENDED: Keep using LAN mode for development" -ForegroundColor Green
Write-Host "📱 For mobile access:" -ForegroundColor Cyan
Write-Host "   1. Connect phone to same WiFi" -ForegroundColor White
Write-Host "   2. Open Expo Go app" -ForegroundColor White
Write-Host "   3. Enter manually: exp://192.168.2.118:8081" -ForegroundColor Yellow
Write-Host "   4. Or scan QR code with Expo Go (not camera)" -ForegroundColor White

Write-Host "🌐 Alternative: Use web version for testing" -ForegroundColor Blue
Write-Host "   Open: http://localhost:8081" -ForegroundColor Yellow

Read-Host "Press Enter to continue..."


