#!/bin/bash

set -e

echo "================================="
echo "1. Install npm packages"
echo "================================="
npm install

echo ""
echo "================================="
echo "2. Build Vite"
echo "================================="
npm run build

echo ""
echo "================================="
echo "3. Install iOS Pods"
echo "================================="
cd ios/App

pod install

cd ../..

echo ""
echo "================================="
echo "4. Sync Capacitor"
echo "================================="
npx cap sync ios

echo ""
echo "================================="
echo "5. Open Xcode"
echo "================================="
open ios/App/App.xcworkspace

echo ""
echo "================================="
echo "Setup Complete"
echo "================================="
echo "請在 Xcode 檢查："
echo "1. Signing & Capabilities"
echo "2. Team 是否已選擇"
echo "3. 連接 iPad"
echo "4. 按 Run (▶)"