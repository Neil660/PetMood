/**
 * 原生功能桥接层
 * 在 Web 环境中提供降级方案，在原生 App 中调用真正的原生 API
 */

// 检测是否在原生 App 环境中
export function isNativeApp(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    (window as any).Capacitor !== undefined ||
    (window as any).webkit?.messageHandlers !== undefined
  );
}

// 检测是否为 iOS 设备
export function isIOS(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

// 检测是否为 Android 设备
export function isAndroid(): boolean {
  if (typeof window === 'undefined') return false;
  return /Android/.test(navigator.userAgent);
}

// ============ Sign in with Apple ============

export interface AppleSignInResult {
  userId: string;
  email: string;
  name: string;
  identityToken: string;
  authorizationCode: string;
  error?: string;
}

/**
 * 使用 Apple 账号登录
 * 在 Web 环境中返回错误提示，在原生 App 中调用真正的 Sign in with Apple
 */
export async function signInWithApple(): Promise<AppleSignInResult> {
  if (!isNativeApp()) {
    return {
      userId: '',
      email: '',
      name: '',
      identityToken: '',
      authorizationCode: '',
      error: '请在 PetMood App 中使用 Apple 登录',
    };
  }

  try {
    const capacitorApp = (window as any).Capacitor;
    if (capacitorApp?.Plugins?.CapacitorBridge) {
      const result = await capacitorApp.Plugins.CapacitorBridge.signInWithApple();
      return result as AppleSignInResult;
    }
    return {
      userId: '',
      email: '',
      name: '',
      identityToken: '',
      authorizationCode: '',
      error: 'Capacitor 插件未初始化',
    };
  } catch (error: any) {
    return {
      userId: '',
      email: '',
      name: '',
      identityToken: '',
      authorizationCode: '',
      error: error.message || 'Apple 登录失败',
    };
  }
}

// ============ In-App Purchase ============

export interface IAPProduct {
  id: string;
  title: string;
  description: string;
  price: string;
  priceLocale: string;
  type: 'subscription' | 'consumable';
}

export interface IAPPurchaseResult {
  success: boolean;
  transactionId?: string;
  receipt?: string;
  cancelled?: boolean;
  pending?: boolean;
  error?: string;
}

// 产品 ID 映射
export const PRODUCT_IDS = {
  pro_monthly: 'com.petmood.pro.monthly',
  pro_yearly: 'com.petmood.pro.yearly',
  lifetime: 'com.petmood.lifetime',
} as const;

/**
 * 获取产品列表
 */
export async function getProducts(): Promise<IAPProduct[]> {
  if (!isNativeApp()) {
    // Web 环境返回模拟数据
    return [
      { id: PRODUCT_IDS.pro_monthly, title: 'Pro月度', description: '无限次分析', price: '9.9', priceLocale: 'zh_CN', type: 'subscription' },
      { id: PRODUCT_IDS.pro_yearly, title: 'Pro年度', description: '包含全部功能', price: '68', priceLocale: 'zh_CN', type: 'subscription' },
      { id: PRODUCT_IDS.lifetime, title: '终身会员', description: '一次购买永久使用', price: '198', priceLocale: 'zh_CN', type: 'consumable' },
    ];
  }

  try {
    const capacitorApp = (window as any).Capacitor;
    if (capacitorApp?.Plugins?.CapacitorBridge) {
      const result = await capacitorApp.Plugins.CapacitorBridge.getProducts({
        productIds: Object.values(PRODUCT_IDS),
      });
      return result.products as IAPProduct[];
    }
    return [];
  } catch (error) {
    console.error('获取产品列表失败:', error);
    return [];
  }
}

/**
 * 购买产品
 */
export async function purchaseProduct(planId: keyof typeof PRODUCT_IDS): Promise<IAPPurchaseResult> {
  const productId = PRODUCT_IDS[planId];

  if (!isNativeApp()) {
    // Web 环境提示用户
    return {
      success: false,
      error: '请在 PetMood App 中完成订阅',
    };
  }

  try {
    const capacitorApp = (window as any).Capacitor;
    if (capacitorApp?.Plugins?.CapacitorBridge) {
      const result = await capacitorApp.Plugins.CapacitorBridge.purchaseProduct({
        productId,
      });
      return result as IAPPurchaseResult;
    }
    return { success: false, error: 'Capacitor 插件未初始化' };
  } catch (error: any) {
    return { success: false, error: error.message || '购买失败' };
  }
}

/**
 * 恢复购买
 */
export async function restorePurchases(): Promise<{ success: boolean; products?: any[]; error?: string }> {
  if (!isNativeApp()) {
    return { success: false, error: '请在 PetMood App 中恢复购买' };
  }

  try {
    const capacitorApp = (window as any).Capacitor;
    if (capacitorApp?.Plugins?.CapacitorBridge) {
      const result = await capacitorApp.Plugins.CapacitorBridge.restorePurchases();
      return result;
    }
    return { success: false, error: 'Capacitor 插件未初始化' };
  } catch (error: any) {
    return { success: false, error: error.message || '恢复购买失败' };
  }
}

// ============ Push Notifications ============

/**
 * 注册推送通知
 */
export async function registerForPushNotifications(): Promise<{ granted: boolean; error?: string }> {
  if (!isNativeApp()) {
    // Web 环境使用浏览器通知 API
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return { granted: permission === 'granted' };
    }
    return { granted: false, error: '当前环境不支持推送通知' };
  }

  try {
    const capacitorApp = (window as any).Capacitor;
    if (capacitorApp?.Plugins?.CapacitorBridge) {
      const result = await capacitorApp.Plugins.CapacitorBridge.registerForPushNotifications();
      return result;
    }
    return { granted: false, error: 'Capacitor 插件未初始化' };
  } catch (error: any) {
    return { granted: false, error: error.message || '注册推送通知失败' };
  }
}

// ============ Camera & Photos ============

/**
 * 从相机拍照
 */
export async function takePhoto(): Promise<{ filePath: string; error?: string }> {
  if (!isNativeApp()) {
    return { filePath: '', error: '请在 PetMood App 中使用拍照功能' };
  }

  try {
    const capacitorApp = (window as any).Capacitor;
    if (capacitorApp?.Plugins?.Camera) {
      const image = await capacitorApp.Plugins.Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: 'uri',
        source: 'CAMERA',
      });
      return { filePath: image.webPath || image.path };
    }
    return { filePath: '', error: 'Camera 插件未初始化' };
  } catch (error: any) {
    return { filePath: '', error: error.message || '拍照失败' };
  }
}

/**
 * 从相册选择照片
 */
export async function pickPhoto(): Promise<{ filePath: string; error?: string }> {
  if (!isNativeApp()) {
    return { filePath: '', error: '请在 PetMood App 中使用相册功能' };
  }

  try {
    const capacitorApp = (window as any).Capacitor;
    if (capacitorApp?.Plugins?.Camera) {
      const image = await capacitorApp.Plugins.Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: 'uri',
        source: 'PHOTOS',
      });
      return { filePath: image.webPath || image.path };
    }
    return { filePath: '', error: 'Camera 插件未初始化' };
  } catch (error: any) {
    return { filePath: '', error: error.message || '选择照片失败' };
  }
}
