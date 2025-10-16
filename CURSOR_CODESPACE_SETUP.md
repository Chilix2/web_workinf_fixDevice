# 🎯 Connecting Cursor IDE to GitHub Codespaces

This guide will help you connect Cursor IDE to your GitHub Codespace for seamless development.

## 🚀 Quick Start (Recommended Method)

### Step 1: Install GitHub Codespaces Extension
1. Open Cursor IDE
2. Press `Ctrl+Shift+X` (Windows) or `Cmd+Shift+X` (Mac) to open Extensions
3. Search for "GitHub Codespaces"
4. Install the official **GitHub Codespaces** extension by GitHub

### Step 2: Connect to Your Codespace
1. Press `Ctrl+Shift+P` (Windows) or `Cmd+Shift+P` (Mac) to open Command Palette
2. Type: `Codespaces: Connect to Codespace`
3. Select your `social-media-app-github` repository
4. Choose your running Codespace or create a new one
5. Cursor will automatically connect and open your project

## 🔧 Alternative Methods

### Method 2: Using GitHub CLI
If you have GitHub CLI installed:

```bash
# List all your Codespaces
gh codespace list

# Connect to a specific Codespace
gh codespace code --codespace <CODESPACE-NAME>

# Or create and connect to a new one
gh codespace create --repo YOUR-USERNAME/social-media-app-github
```

### Method 3: SSH Connection
1. Go to your Codespace in the browser
2. Click the "..." menu (three dots) in the top right
3. Select "Copy SSH Command"
4. In Cursor, press `Ctrl+Shift+P` and type `Remote-SSH: Connect to Host`
5. Paste the SSH command and connect

### Method 4: Direct Repository Clone
```bash
# Clone your repository locally
git clone https://github.com/YOUR-USERNAME/social-media-app-github.git
cd social-media-app-github

# Open in Cursor
cursor .

# Then connect to remote Codespace using Method 1
```

## ⚙️ Cursor Configuration

I've created optimized Cursor settings for your project:

### 📁 Files Created:
- `.cursor/settings.json` - Optimized Cursor settings for React Native development
- `.cursor/launch.json` - Debug configurations for Expo development

### 🎯 Key Features:
- **Auto-formatting** on save with Prettier
- **ESLint** integration with auto-fix
- **TypeScript** support with auto-imports
- **Tailwind CSS** IntelliSense
- **React Native** tools integration
- **Git** auto-fetch and smart commit

## 🚀 Development Workflow

### Starting Development
Once connected to your Codespace:

1. **Open Terminal** in Cursor (`Ctrl+`` ` or `View > Terminal`)
2. **Start Development Server**:
   ```bash
   npm run dev          # Start Expo development server
   npm run dev:web      # Start web development server
   npm run dev:tunnel   # Start with tunnel for mobile testing
   ```

### Using Debug Configurations
Cursor now has pre-configured launch configurations:

1. Press `F5` or go to `Run > Start Debugging`
2. Choose from:
   - **Start Expo Development Server**
   - **Start Expo Web Server**
   - **Start Expo with Tunnel**
   - **Run Tests**

### Port Forwarding
Your Codespace automatically forwards these ports:
- **8081** - Metro Bundler (React Native)
- **19000** - Expo Dev Tools
- **19001** - Expo Dev Server
- **19002** - Expo Tunnel
- **3000** - Web Development Server

## 📱 Mobile Testing

### Using Expo Go App
1. Install Expo Go on your mobile device
2. Start development server: `npm run dev`
3. Scan the QR code with Expo Go app

### Using Web Browser
1. Run: `npm run dev:web`
2. Open the forwarded port 3000 in your browser

## 🔍 Troubleshooting

### Connection Issues
- **Extension not found**: Make sure you have the GitHub Codespaces extension installed
- **Authentication failed**: Sign in to GitHub in Cursor (`Ctrl+Shift+P` → `GitHub: Sign in`)
- **Codespace not listed**: Create a new Codespace from GitHub.com first

### Development Issues
- **Ports not forwarding**: Check the "Ports" tab in Cursor's bottom panel
- **Dependencies missing**: Run `npm install` in the terminal
- **Expo CLI issues**: Run `npx expo install --fix`

### Performance Tips
- Use **web development** for faster iteration: `npm run dev:web`
- **Clear cache** when experiencing issues: `npm run dev:clear`
- Use **tunnel** only when needed (slower than LAN)

## 🎉 Benefits of This Setup

1. **Cloud Development**: Use GitHub's powerful infrastructure
2. **Seamless Integration**: Cursor works perfectly with Codespaces
3. **Pre-configured Environment**: Everything set up automatically
4. **Mobile Testing**: Easy access to mobile devices via Expo Go
5. **Collaboration**: Share Codespaces with team members
6. **Cost Effective**: Pay only for what you use

## 📋 Quick Commands Reference

```bash
# Development
npm run dev          # Start Expo development server
npm run dev:web      # Start web development server
npm run dev:tunnel   # Start with tunnel for mobile testing
npm run dev:clear    # Start with cleared cache

# Testing
npm test             # Run tests
npm run test:watch   # Run tests in watch mode

# Linting
npm run lint         # Run ESLint
npx prettier --write .  # Format code
```

## 🆘 Need Help?

1. **Check Cursor's Command Palette**: `Ctrl+Shift+P` for all available commands
2. **Review GitHub Codespaces docs**: https://docs.github.com/en/codespaces
3. **Check Expo documentation**: https://docs.expo.dev/
4. **Restart Codespace** if experiencing issues

Your React Native social media app is now ready for cloud development with Cursor IDE and GitHub Codespaces! 🚀


