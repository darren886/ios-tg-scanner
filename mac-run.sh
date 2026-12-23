#!/bin/bash

set -e

echo "================================="
echo "1. 下拉最新程式碼"
echo "================================="
git pull

echo ""
echo "================================="
echo "2. Build Vite"
echo "================================="
npm run build

echo ""
echo "================================="
echo "3. Sync to iOS"
echo "================================="
npx cap sync ios

echo ""
echo "================================="
echo "4. Open Xcode"
echo "================================="
npx cap open ios

echo ""
echo "================================="
echo "Setup Complete"
echo "================================="
echo "請在 Xcode 檢查："
echo "1. Signing & Capabilities"
echo "2. Team 是否已選擇"
echo "3. 連接 iPad"
echo "4. 按 Run (▶)"