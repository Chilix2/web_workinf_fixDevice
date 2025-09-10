@echo off
echo Starting Designers Design AUTOPILOT...
echo.
echo This will:
echo - Set up environment variables
echo - Clean up stale processes
echo - Update Expo dependencies
echo - Clear caches
echo - Configure firewall rules
echo - Start Expo with tunnel mode
echo.
echo Press any key to continue or Ctrl+C to cancel...
pause >nul

powershell -ExecutionPolicy Bypass -File "%~dp0autopilot.ps1"

