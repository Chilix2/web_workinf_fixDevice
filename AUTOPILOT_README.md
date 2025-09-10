# 🚀 Designers Design AUTOPILOT

A PowerShell script that automates the setup and maintenance of your Expo development environment on Windows, specifically optimized for Expo SDK 53.

## 🎯 What It Does

The autopilot script automatically:

1. **Sets up environment variables** for non-interactive, stable development
2. **Kills stale processes** that cause connection timeouts
3. **Updates Expo dependencies** to SDK 53-compatible versions
4. **Clears caches** that break QR code sessions
5. **Configures firewall rules** for Expo ports (8081, 19000, 19001, 19002)
6. **Runs dependency health checks** with auto-fixes
7. **Starts Expo with tunnel mode** (most reliable for Windows→iPhone)
8. **Auto-restarts** if the server crashes

## 🚀 Quick Start

### Option 1: Double-click (Easiest)
```bash
# Just double-click this file:
autopilot.bat
```

### Option 2: PowerShell
```bash
# Run directly with PowerShell:
npm run dev:autopilot
```

### Option 3: Command Line
```bash
# From your project directory:
powershell -ExecutionPolicy Bypass -File autopilot.ps1
```

## 📱 Why Tunnel Mode?

- **Skips LAN issues** that commonly break Expo on Windows
- **No firewall prompts** - automatically configured
- **Works reliably** with iPhone/Android devices
- **Stable QR codes** that don't expire

## 🔧 Manual Commands

If you prefer manual control, you can use these npm scripts:

```bash
# Start with tunnel mode
npm run dev:tunnel

# Start with cleared cache
npm run dev:clear

# Clean caches manually
npm run clean

# Check/fix dependencies
npm run doctor
```

## 📊 Monitoring

- **Logs are saved** to `.expo/autopilot.log`
- **Console output** shows real-time status
- **Auto-restart counter** tracks stability
- **Color-coded messages** for easy reading

## 🛑 Stopping the Autopilot

Press `Ctrl+C` in the terminal to stop the autopilot script.

## 🔍 Troubleshooting

### If you get permission errors:
```bash
# Run PowerShell as Administrator, then:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### If ports are still blocked:
```bash
# Check what's using the ports:
netstat -ano | findstr :8081
netstat -ano | findstr :19000
```

### If dependencies are mismatched:
```bash
npm run doctor
npm run clean
```

## 🎨 Customization

The script is designed to be safe and non-destructive. You can modify:
- **Port numbers** in the firewall rules
- **Restart delay** (currently 5 seconds)
- **Log file location**
- **Additional dependencies** to install

## 📋 Requirements

- Windows 10/11
- PowerShell 5.1+
- Node.js 18+
- Expo CLI
- Administrator privileges (for firewall rules)

## 🚨 Important Notes

- **First run** will prompt for Administrator privileges
- **Firewall rules** are added once and persist
- **Environment variables** are set permanently
- **Tunnel mode** requires internet connection
- **Auto-restart** means the script runs until manually stopped

---

**Happy coding! 🎉** The autopilot will keep your Expo development environment running smoothly.

