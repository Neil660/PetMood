import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

// 格式化相对时间
export function formatRelativeTime(date: string | Date): string {
  return dayjs(date).fromNow();
}

// 格式化日期
export function formatDate(date: string | Date, format = 'YYYY-MM-DD HH:mm'): string {
  return dayjs(date).format(format);
}

// 格式化日期（仅日期）
export function formatDateOnly(date: string | Date): string {
  return dayjs(date).format('YYYY-MM-DD');
}

// 获取问候语
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return '早上好';
  if (hour < 18) return '下午好';
  return '晚上好';
}

// 获取情绪颜色
export function getEmotionColor(emotion: string): string {
  const colors: Record<string, string> = {
    happy: '#FFD700',
    relaxed: '#4ECDC4',
    anxious: '#7B8CDE',
    angry: '#FF6B6B',
    needs_attention: '#A0A0A0',
    fearful: '#9B59B6',
  };
  return colors[emotion] || '#999';
}

// 获取情绪标签
export function getEmotionLabel(emotion: string): string {
  const labels: Record<string, string> = {
    happy: '开心',
    relaxed: '放松',
    anxious: '焦虑',
    angry: '愤怒',
    needs_attention: '需关注',
    fearful: '恐惧',
  };
  return labels[emotion] || '未知';
}

// 获取情绪图标
export function getEmotionIcon(emotion: string): string {
  const icons: Record<string, string> = {
    happy: '😊',
    relaxed: '😌',
    anxious: '😰',
    angry: '😠',
    needs_attention: '😟',
    fearful: '😨',
  };
  return icons[emotion] || '😐';
}

// 获取宠物类型图标
export function getPetTypeIcon(type: string): string {
  return type === 'cat' ? '🐱' : '🐶';
}

// 获取宠物类型标签
export function getPetTypeLabel(type: string): string {
  return type === 'cat' ? '猫咪' : '狗狗';
}

// 格式化会员类型
export function formatMemberType(type: string): string {
  const types: Record<string, string> = {
    free: '免费用户',
    pro_monthly: 'Pro月度会员',
    pro_yearly: 'Pro年度会员',
    lifetime: '终身会员',
  };
  return types[type] || '免费用户';
}

// 格式化置信度
export function formatConfidence(confidence: number): string {
  return `${Math.round(confidence)}%`;
}

// 截断文本
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
