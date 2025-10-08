# Expo Go Mobile Connection Fix Script
Write-Host "📱 Fixing Expo Go Mobile Connection..." -ForegroundColor Green

# Kill existing processes
Write-Host "🔄 Stopping current server..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null

# Set environment
$env:CI = $null
$env:NODE_ENV = "development"

Write-Host "🌐 Your computer IP: $(ipconfig | Select-String 'IPv4' | Select-Object -First 1)" -ForegroundColor Cyan

Write-Host "📋 Troubleshooting Steps:" -ForegroundColor Magenta
Write-Host "1. ✅ Make sure phone is on SAME WiFi as computer" -ForegroundColor White
Write-Host "2. ✅ Install Expo Go app from App Store/Play Store" -ForegroundColor White
Write-Host "3. ✅ Try scanning QR code with Expo Go app (not camera)" -ForegroundColor White
Write-Host "4. ✅ If QR fails, manually enter: exp://192.168.2.118:8081" -ForegroundColor White

Write-Host "🚀 Starting server with multiple connection options..." -ForegroundColor Green

# Try tunnel first for mobile compatibility
Write-Host "🌍 Trying tunnel mode (best for mobile)..." -ForegroundColor Cyan
try {
    npx expo start --tunnel --clear
} catch {
    Write-Host "⚠️ Tunnel failed, trying LAN..." -ForegroundColor Yellow
    npx expo start --lan --clear
}

Write-Host "✅ Server started! Check terminal for QR code" -ForegroundColor Green


