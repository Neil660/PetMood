#!/bin/bash

# PetMood Android 正式签名 Keystore 生成脚本
# 用法: ./scripts/generate-keystore.sh

echo "=========================================="
echo "PetMood Android Keystore 生成工具"
echo "=========================================="
echo ""

# 配置参数
KEYSTORE_DIR="android/app"
KEYSTORE_FILE="$KEYSTORE_DIR/petmood.keystore"
KEY_ALIAS="petmood"
VALIDITY=36500  # 100年

echo "将生成以下配置的 Keystore:"
echo "  - 文件位置: $KEYSTORE_FILE"
echo "  - Key Alias: $KEY_ALIAS"
echo "  - 有效期: $VALIDITY 天"
echo ""

# 生成 Keystore
keytool -genkey -v \
    -keystore "$KEYSTORE_FILE" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA \
    -keysize 2048 \
    -validity $VALIDITY \
    -storepass petmood2026 \
    -keypass petmood2026 \
    -dname "CN=PetMood, OU=Development, O=PetMood, L=Shanghai, ST=Shanghai, C=CN"

if [ $? -eq 0 ]; then
    echo ""
    echo "=========================================="
    echo "Keystore 生成成功！"
    echo "=========================================="
    echo ""
    echo "文件位置: $KEYSTORE_FILE"
    echo "Store Password: petmood2026"
    echo "Key Alias: $KEY_ALIAS"
    echo "Key Password: petmood2026"
    echo ""
    echo "重要提示："
    echo "1. 请妥善保管此文件和密码，丢失后无法恢复"
    echo "2. 发布应用时需要此文件签名"
    echo "3. 建议将密码存储在安全的密码管理器中"
    echo "4. 不要将此文件提交到 Git 仓库"
    echo ""

    # 添加到 .gitignore
    if ! grep -q "petmood.keystore" .gitignore 2>/dev/null; then
        echo "android/app/petmood.keystore" >> .gitignore
        echo "已将 keystore 文件添加到 .gitignore"
    fi
else
    echo ""
    echo "Keystore 生成失败！"
    echo "请确保已安装 Java JDK（包含 keytool 工具）"
    exit 1
fi
