import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.petmood.app',
  appName: 'PetMood',
  webDir: 'web/out',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    Camera: {
      quality: 90,
      allowEditing: false,
      resultType: 'uri',
    },
    Filesystem: {
      directory: 'DOCUMENTS',
    },
  },
  ios: {
    scheme: 'PetMood',
    contentInset: 'automatic',
    infoPlist: {
      NSCameraUsageDescription: 'PetMood 需要使用相机来拍摄宠物照片，以便进行情绪分析',
      NSPhotoLibraryUsageDescription: 'PetMood 需要访问相册来选择已有的宠物照片进行分析',
      NSPhotoLibraryAddUsageDescription: 'PetMood 需要保存分析结果图片到您的相册',
      NSLocationWhenInUseUsageDescription: 'PetMood 需要获取位置信息来为您推荐附近的宠物医院',
    },
  },
  android: {
    allowMixedContent: true,
    backgroundColor: '#FFFAF5',
    buildOptions: {
      // 安卓构建配置
      keystorePath: './android/app/petmood.keystore',
      keystoreAlias: 'petmood',
      releaseType: 'APK',
      signingType: 'apksigner',
    },
  },
};

export default config;
