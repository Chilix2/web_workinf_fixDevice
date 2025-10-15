#!/bin/bash
# Quick sync script for pushing changes

echo "🔄 Syncing changes to repository..."

# Add all changes
git add .

# Commit with message
if [ -z "$1" ]; then
    git commit -m "Update: $(date '+%Y-%m-%d %H:%M:%S')"
else
    git commit -m "$1"
fi

# Push to remote
git push origin master

echo "✅ Changes pushed! Run 'git pull' on your local PC to sync."





