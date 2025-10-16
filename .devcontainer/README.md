# GitHub Codespaces Setup

This directory contains the configuration files needed to run your React Native social media app in GitHub Codespaces.

## What's Included

- **Dockerfile**: Custom container with Node.js, Android SDK, and Expo CLI
- **devcontainer.json**: VS Code configuration with extensions and settings
- **setup-codespace.sh**: Automated setup script for development environment

## Getting Started

### 1. Create a Codespace

1. Go to your GitHub repository
2. Click the green "Code" button
3. Select "Codespaces" tab
4. Click "Create codespace on main" or "New codespace"

### 2. Automatic Setup

When your Codespace starts, it will automatically:
- Install all project dependencies (`npm install`)
- Set up the development environment
- Configure VS Code with React Native extensions
- Forward necessary ports (8081, 19000-19002, 3000)

### 3. Start Development

Once your Codespace is ready, run:

```bash
# Start the development server
npm run dev

# Or use the convenient aliases
dev          # Start Expo development server
dev-web      # Start web development server  
dev-tunnel   # Start with tunnel for mobile testing
```

## Available Commands

### Development
- `npm run dev` - Start Expo development server
- `npm run dev:web` - Start web development server
- `npm run dev:tunnel` - Start with tunnel for mobile testing
- `npm run dev:clear` - Start with cleared cache
- `npm run dev:fresh` - Fresh start with reset cache

### Testing
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage

### Linting & Formatting
- `npm run lint` - Run ESLint
- `npx prettier --write .` - Format code

## Port Forwarding

The following ports are automatically forwarded:
- **8081** - Metro Bundler (React Native)
- **19000** - Expo Dev Tools
- **19001** - Expo Dev Server
- **19002** - Expo Tunnel
- **3000** - Web Development Server

## Mobile Testing

### Using Expo Go App
1. Install Expo Go on your mobile device
2. Start the development server: `npm run dev`
3. Scan the QR code with Expo Go app

### Using Web Browser
1. Run: `npm run dev:web`
2. Open the forwarded port 3000 in your browser

### Using Tunnel (for external access)
1. Run: `npm run dev:tunnel`
2. Share the tunnel URL with others for testing

## VS Code Extensions

The following extensions are automatically installed:
- TypeScript support
- Tailwind CSS IntelliSense
- Prettier code formatter
- ESLint
- Expo tools
- React Native tools
- Git and GitHub integration

## Troubleshooting

### If dependencies fail to install
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### If Expo CLI issues occur
```bash
# Reinstall Expo CLI
npm install -g @expo/cli@latest
npx expo install --fix
```

### If ports aren't forwarding
1. Check the "Ports" tab in VS Code
2. Ensure ports 8081, 19000-19002, and 3000 are forwarded
3. Try restarting the Codespace

## Environment Variables

Make sure to set up your environment variables in the Codespace:
1. Create a `.env.local` file (this is gitignored)
2. Add your API keys and configuration
3. Restart the development server

## Performance Tips

- Use the web version for faster development: `npm run dev:web`
- Clear cache when experiencing issues: `npm run dev:clear`
- Use tunnel only when needed (it's slower than LAN)

## Support

If you encounter issues:
1. Check the VS Code terminal for error messages
2. Review the Expo documentation
3. Check GitHub Codespaces documentation
4. Restart the Codespace if needed


