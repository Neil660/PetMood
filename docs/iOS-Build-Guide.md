# PetMood iOS 构建指南

## 前置条件

### 必需环境
- **Mac 电脑**（MacBook/iMac/Mac Mini 均可）
- **Xcode 15+**（从 App Store 免费下载）
- **Node.js 18+**
- **Apple Developer 账号**（$99/年，https://developer.apple.com/programs/）

### 可选环境
- **CocoaPods**（iOS 依赖管理）
- **Homebrew**（Mac 包管理器）

---

## 第一步：安装依赖

```bash
# 在项目根目录
npm install

# 安装 Capacitor CLI
npm install -g @capacitor/cli
```

---

## 第二步：初始化 Capacitor

```bash
# 初始化 Capacitor（如果还没有执行过）
npx cap init PetMood com.petmood.app --web-dir web/out

# 添加 iOS 平台
npx cap add ios

# 同步 Web 代码到 iOS 项目
npx cap sync
```

---

## 第三步：构建 Web 应用

```bash
# 构建 Next.js 生产版本
cd web
npm run build
cd ..

# 同步到 iOS 项目
npx cap copy ios
```

---

## 第四步：配置 Xcode 项目

### 4.1 打开 Xcode 项目

```bash
npx cap open ios
```

### 4.2 配置签名

1. 在 Xcode 左侧导航栏选择 **App** 项目
2. 选择 **Signing & Capabilities** 标签
3. 勾选 **Automatically manage signing**
4. 在 **Team** 下拉菜单中选择你的开发者账号
5. **Bundle Identifier** 设置为 `com.petmood.app`

### 4.3 添加必需的 Capabilities

点击 **+ Capability** 按钮，添加以下能力：

1. **Sign in with Apple**
   - 搜索并添加 "Sign in with Apple"
   - 这是 iOS 强制要求的登录方式

2. **Push Notifications**
   - 搜索并添加 "Push Notifications"
   - 用于健康提醒推送

3. **Background Modes**
   - 搜索并添加 "Background Modes"
   - 勾选 "Remote notifications"

### 4.4 配置 Info.plist 权限描述

在 `ios/App/App/Info.plist` 中确认以下权限描述已存在：

```xml
<key>NSCameraUsageDescription</key>
<string>PetMood 需要使用相机来拍摄宠物照片，以便进行情绪分析</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>PetMood 需要访问相册来选择已有的宠物照片进行分析</string>
<key>NSPhotoLibraryAddUsageDescription</key>
<string>PetMood 需要保存分析结果图片到您的相册</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>PetMood 需要获取位置信息来为您推荐附近的宠物医院</string>
```

---

## 第五步：配置 App Store Connect

### 5.1 创建 App

1. 登录 https://appstoreconnect.apple.com
2. 点击 "我的 App" → "+"
3. 填写信息：
   - **名称：** PetMood
   - **主要语言：** 简体中文
   - **套装 ID：** com.petmood.app
   - **SKU：** petmood-ios

### 5.2 配置内购产品

1. 进入 App → "功能" → "App 内购买项目"
2. 添加以下产品：

| 产品 ID | 类型 | 价格 | 说明 |
|---------|------|------|------|
| com.petmood.pro.monthly | 自动续期订阅 | ¥9.9/月 | Pro 月度会员 |
| com.petmood.pro.yearly | 自动续期订阅 | ¥68/年 | Pro 年度会员 |
| com.petmood.lifetime | 消耗型 | ¥198 | 终身会员 |

3. 创建订阅组：
   - 进入 "App 内购买项目" → "订阅组"
   - 创建组 "PetMood Pro"
   - 将月度和年度订阅添加到此组

### 5.3 配置隐私营养标签

在 App Store Connect → App → "App 隐私" 中填写：

| 数据类型 | 用途 | 是否关联用户 |
|----------|------|-------------|
| 联系信息（手机号） | 应用功能 | 是 |
| 照片 | 应用功能 | 是 |
| 使用数据 | 应用功能 | 否 |
| 诊断 | 应用功能 | 否 |

---

## 第六步：配置推送通知

### 6.1 创建 APNs 密钥

1. 登录 https://developer.apple.com/account
2. 进入 "Certificates, Identifiers & Profiles"
3. 点击 "Keys" → "+"
4. 勾选 "Apple Push Notifications service (APNs)"
5. 下载 `.p8` 密钥文件

### 6.2 在后端配置推送

在 `server/.env` 中添加：

```env
# Apple Push Notifications
APNS_KEY_ID=你的KeyID
APNS_TEAM_ID=你的TeamID
APNS_KEY_PATH=./keys/AuthKey.p8
APNS_BUNDLE_ID=com.petmood.app
```

---

## 第七步：构建并提交审核

### 7.1 构建 Archive

1. 在 Xcode 中选择目标设备为 "Any iOS Device"
2. 菜单栏 → Product → Archive
3. 等待构建完成

### 7.2 上传到 App Store Connect

1. 在 Archive 窗口中选择刚刚构建的 Archive
2. 点击 "Distribute App"
3. 选择 "App Store Connect"
4. 选择 "Upload"
5. 按照向导完成上传

### 7.3 提交审核

1. 在 App Store Connect 中进入你的 App
2. 点击 "+" 创建新版本
3. 填写版本信息：
   - **版本号：** 1.0.0
   - **描述：** AI宠物情绪识别工具
   - **关键词：** 宠物情绪,猫咪心情,狗狗心情,宠物AI
   - **截图：** 准备 6.5 英寸和 5.5 英寸 iPhone 截图
4. 选择刚刚上传的构建版本
5. 填写审核信息：
   - **测试账号：** 13800138000 / 123456
   - **审核备注：** 参见 docs/AppStore-Review-Guide.md
6. 点击 "提交以供审核"

---

## 常见问题

### Q: 没有 Mac 电脑怎么办？

**方案一：云 Mac 服务**
- MacStadium (https://www.macstadium.com)
- MacinCloud (https://www.macincloud.com)
- 价格约 $30-50/月

**方案二：GitHub Actions**
- 使用 GitHub Actions 的 macOS runner 构建
- 需要 Apple Developer 证书

### Q: 构建报错 "Signing requires a development team"

在 Xcode 中：
1. 选择项目 → Signing & Capabilities
2. Team 选择你的开发者账号
3. 如果没有，需要先添加 Apple Developer 账号

### Q: 如何测试 IAP？

1. 在 App Store Connect 创建 Sandbox 测试员
2. 在 iPhone 设置 → App Store → Sandbox 账号
3. 运行 App 进行购买测试

### Q: 如何测试推送通知？

1. 必须使用真机（模拟器不支持推送）
2. 确保 APNs 密钥配置正确
3. 使用 Pusher 或 NWPusher 工具测试

---

## 文件结构

```
ios/
├── App/
│   ├── App/
│   │   ├── AppDelegate.swift          # App 入口
│   │   ├── CapacitorBridge.swift      # 原生桥接（Sign in with Apple、IAP、推送）
│   │   ├── Info.plist                 # 权限配置
│   │   └── PrivacyInfo.xcprivacy      # 隐私清单
│   ├── App.xcodeproj                  # Xcode 项目文件
│   └── Podfile                        # CocoaPods 依赖
```

---

## 构建检查清单

- [ ] Apple Developer 账号已激活
- [ ] Xcode 已安装并配置签名
- [ ] Web 应用已构建 (`npm run build:web`)
- [ ] Capacitor 已同步 (`npx cap sync`)
- [ ] Info.plist 权限描述已配置
- [ ] Sign in with Apple Capability 已添加
- [ ] Push Notifications Capability 已添加
- [ ] App Store Connect 已创建 App
- [ ] 内购产品已配置
- [ ] 隐私营养标签已填写
- [ ] 测试账号已准备
- [ ] 截图已准备（6.5英寸 + 5.5英寸）
- [ ] Archive 构建成功
- [ ] 已上传到 App Store Connect
- [ ] 已提交审核
