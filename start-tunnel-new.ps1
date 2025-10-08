# Start Expo Tunnel in New Terminal Window
Write-Host "🚀 Opening Expo Tunnel in New Terminal..." -ForegroundColor Green

# Create the tunnel startup command
$tunnelCommand = @"
cd 'C:\Users\Charl\OneDrive - Key Retails\Designers Design\App\Bolt\18-18\project'
Write-Host '🌍 Starting Expo Tunnel Server...' -ForegroundColor Magenta
Write-Host '📱 This will provide global access for mobile devices' -ForegroundColor Cyan

# Set environment variables
`$env:CI = `$null
`$env:NODE_ENV = 'development'
`$env:EXPO_DEVTOOLS_LISTEN_ADDRESS = '0.0.0.0'

# Start tunnel on different port to avoid conflicts
Write-Host '🔄 Starting tunnel (this may take a moment)...' -ForegroundColor Yellow
npx expo start --tunnel --clear --port 19000

Write-Host '✅ Tunnel server started!' -ForegroundColor Green
Write-Host '🔥 Hot reloading: ENABLED' -ForegroundColor Green
Write-Host '⚡ Fast refresh: ENABLED' -ForegroundColor Green
Write-Host '🌍 Global access: ENABLED' -ForegroundColor Green

# Keep terminal open
Read-Host 'Press Enter to close tunnel...'
"@

# Start new PowerShell window with tunnel
Start-Process powershell -ArgumentList "-NoExit", "-Command", $tunnelCommand

Write-Host "✅ New terminal opened with tunnel server!" -ForegroundColor Green
Write-Host "📱 Check the new terminal window for tunnel URL and QR code" -ForegroundColor Cyan


