#!/bin/bash

# PetMood Android 发布构建脚本
# 用法: ./scripts/build-android.sh

echo "=========================================="
echo "PetMood Android 发布构建"
echo "=========================================="
echo ""

# 检查 keystore 是否存在
KEYSTORE_FILE="android/app/petmood.keystore"
if [ ! -f "$KEYSTORE_FILE" ]; then
    echo "错误: 未找到签名文件 $KEYSTORE_FILE"
    echo "请先运行 ./scripts/generate-keystore.sh 生成签名"
    exit 1
fi

# 步骤 1: 构建 Web 前端
echo "步骤 1/4: 构建 Web 前端..."
cd web
npm run build
if [ $? -ne 0 ]; then
    echo "Web 前端构建失败！"
    exit 1
fi
cd ..
echo "✅ Web 前端构建完成"
echo ""

# 步骤 2: 同步到 Capacitor
echo "步骤 2/4: 同步到 Capacitor..."
npx cap sync android
if [ $? -ne 0 ]; then
    echo "Capacitor 同步失败！"
    exit 1
fi
echo "✅ Capacitor 同步完成"
echo ""

# 步骤 3: 构建 Android Release APK
echo "步骤 3/4: 构建 Android Release APK..."
cd android
./gradlew assembleRelease
if [ $? -ne 0 ]; then
    echo "Android 构建失败！"
    exit 1
fi
cd ..
echo "✅ Android Release APK 构建完成"
echo ""

# 步骤 4: 输出 APK 位置
APK_PATH="android/app/build/outputs/apk/release/app-release.apk"
if [ -f "$APK_PATH" ]; then
    echo "=========================================="
    echo "构建成功！"
    echo "=========================================="
    echo ""
    echo "APK 文件: $APK_PATH"
    echo "文件大小: $(du -h "$APK_PATH" | cut -f1)"
    echo ""
    echo "下一步："
    echo "1. 在各应用市场注册开发者账号"
    echo "2. 上传 APK 到应用市场"
    echo "3. 填写应用信息、截图、描述"
    echo "4. 提交审核"
    echo ""
else
    echo "警告: 未找到 APK 文件，请检查构建日志"
fi
