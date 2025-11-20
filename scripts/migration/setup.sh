#!/bin/bash

echo "🔥 Setting up Video Data Migration Script"
echo "========================================"

# Navigate to migration directory
cd "$(dirname "$0")"

echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔑 Firebase Setup Required:"
echo "1. Go to Firebase Console: https://console.firebase.google.com"
echo "2. Select your project"
echo "3. Go to Project Settings > Service Accounts"
echo "4. Click 'Generate new private key'"
echo "5. Download the JSON file"
echo "6. Save it as 'serviceAccountKey.json' in this folder"
echo ""

echo "⚙️ Configuration Required:"
echo "1. Open migrateVideoData.ts"
echo "2. Replace 'your-project-id' with your actual Firebase project ID"
echo ""

echo "🚀 Ready to run:"
echo "npm run migrate"
echo ""

echo "✅ Setup complete!"
