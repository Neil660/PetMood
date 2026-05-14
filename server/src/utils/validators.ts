import { z } from 'zod';

// 用户注册验证
export const registerSchema = z.object({
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的手机号'),
  password: z.string().min(6, '密码至少6位').max(50, '密码最多50位'),
  nickname: z.string().min(1, '请输入昵称').max(20, '昵称最多20位').optional(),
});

// 用户登录验证
export const loginSchema = z.object({
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的手机号'),
  password: z.string().min(1, '请输入密码'),
});

// 创建宠物验证
export const createPetSchema = z.object({
  name: z.string().min(1, '请输入宠物名字').max(10, '名字最多10个字符'),
  type: z.enum(['cat', 'dog'], { errorMap: () => ({ message: '请选择宠物类型' }) }),
  breed: z.string().min(1, '请选择品种'),
  gender: z.enum(['male', 'female', 'unknown']).optional(),
  birthday: z.string().optional(),
  weight: z.number().positive().optional(),
  bodyType: z.enum(['thin', 'normal', 'fat']).optional(),
  isNeutered: z.boolean().optional(),
  specialMark: z.string().optional(),
  personality: z.array(z.string()).optional(),
  favoriteFood: z.string().optional(),
  favoriteToy: z.string().optional(),
  afraidOf: z.string().optional(),
  homeDate: z.string().optional(),
});

// 更新宠物验证
export const updatePetSchema = createPetSchema.partial();

// 添加健康记录验证
export const addHealthRecordSchema = z.object({
  type: z.enum(['vaccine', 'illness', 'allergy', 'medication', 'vet']),
  title: z.string().min(1, '请输入标题').max(100, '标题最多100个字符'),
  content: z.string().optional(),
  date: z.string().optional(),
  expireDate: z.string().optional(),
  status: z.enum(['active', 'completed', 'ongoing']).optional(),
});

// 添加备注验证
export const addNoteSchema = z.object({
  note: z.string().max(500, '备注最多500个字符'),
});

// 响应提醒验证
export const respondAlertSchema = z.object({
  response: z.enum(['consulted_vet', 'set_reminder', 'ignored']),
  ignoreReason: z.string().optional(),
});

// 更新用户资料验证
export const updateProfileSchema = z.object({
  nickname: z.string().min(1).max(20).optional(),
  avatar: z.string().optional(),
});

// 更新设置验证
export const updateSettingsSchema = z.object({
  theme: z.enum(['orange', 'green', 'blue', 'white']).optional(),
  darkMode: z.enum(['auto', 'light', 'dark']).optional(),
  dailyReportPush: z.boolean().optional(),
  abnormalAlert: z.boolean().optional(),
  healthAlert: z.boolean().optional(),
  vaccineReminder: z.boolean().optional(),
  birthdayReminder: z.boolean().optional(),
  autoSaveTimeline: z.boolean().optional(),
  autoGenerateShare: z.boolean().optional(),
  autoSyncCloud: z.boolean().optional(),
  photoForTraining: z.boolean().optional(),
  profilePublic: z.boolean().optional(),
  dataSharing: z.boolean().optional(),
  language: z.string().optional(),
});

// 验证工具函数
export function validatePhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone);
}

export function validatePassword(password: string): boolean {
  return password.length >= 6 && password.length <= 50;
}
