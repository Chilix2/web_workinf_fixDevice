#!/bin/bash

# Codespace setup script for React Native Social Media App
echo "🚀 Setting up Codespace for React Native development..."

# Update system packages
echo "📦 Updating system packages..."
sudo apt-get update

# Install additional useful tools
echo "🔧 Installing additional development tools..."
sudo apt-get install -y \
    vim \
    nano \
    htop \
    tree \
    jq \
    && rm -rf /var/lib/apt/lists/*

# Set up git configuration if not already set
if [ -z "$(git config --global user.name)" ]; then
    echo "⚙️  Setting up git configuration..."
    git config --global user.name "Codespace User"
    git config --global user.email "codespace@github.com"
fi

# Install project dependencies
echo "📦 Installing project dependencies..."
npm install

# Set up Expo development environment
echo "📱 Setting up Expo development environment..."
npx expo install --fix

# Create helpful aliases
echo "🔗 Creating helpful aliases..."
cat >> ~/.bashrc << 'EOF'

# React Native / Expo aliases
alias expo-dev="npx expo start"
alias expo-web="npx expo start --web"
alias expo-tunnel="npx expo start --tunnel"
alias expo-clear="npx expo start --clear"
alias expo-fresh="npx expo start --web --clear --reset-cache"

# Development shortcuts
alias dev="npm run dev"
alias dev-web="npm run dev:web"
alias dev-tunnel="npm run dev:tunnel"
alias dev-clear="npm run dev:clear"
alias dev-fresh="npm run dev:fresh"

# Testing
alias test="npm test"
alias test-watch="npm run test:watch"
alias test-coverage="npm run test:coverage"

# Linting and formatting
alias lint="npm run lint"
alias format="npx prettier --write ."

# Git shortcuts
alias gs="git status"
alias ga="git add"
alias gc="git commit"
alias gp="git push"
alias gl="git log --oneline"

EOF

# Reload bashrc
source ~/.bashrc

echo "✅ Codespace setup complete!"
echo ""
echo "🎉 Your React Native development environment is ready!"
echo ""
echo "📋 Available commands:"
echo "  • dev          - Start Expo development server"
echo "  • dev-web      - Start web development server"
echo "  • dev-tunnel   - Start with tunnel for mobile testing"
echo "  • expo-dev     - Direct Expo start command"
echo "  • test         - Run tests"
echo "  • lint         - Run linting"
echo ""
echo "🌐 Ports will be automatically forwarded:"
echo "  • 8081  - Metro Bundler"
echo "  • 19000 - Expo Dev Tools"
echo "  • 19001 - Expo Dev Server"
echo "  • 19002 - Expo Tunnel"
echo "  • 3000  - Web Development Server"
echo ""
echo "🚀 Run 'npm run dev' to start developing!"


