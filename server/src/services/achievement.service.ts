import { prisma } from '../index';

// 成就类型定义
export const ACHIEVEMENTS = {
  first_analysis: {
    type: 'first_analysis',
    name: '初次见面',
    description: '完成第一次宠物情绪分析',
    icon: '🐾',
    rarity: 'common',
  },
  careful_observer: {
    type: 'careful_observer',
    name: '细心观察者',
    description: '连续7天每天至少分析1次',
    icon: '🔍',
    rarity: 'common',
  },
  expert: {
    type: 'expert',
    name: '宠物情绪专家',
    description: '累计分析100次',
    icon: '⭐',
    rarity: 'rare',
  },
  health_guardian: {
    type: 'health_guardian',
    name: '健康守护者',
    description: '及时响应并处理3次健康关注提醒',
    icon: '🛡️',
    rarity: 'rare',
  },
  social达人: {
    type: 'social达人',
    name: '社交达人',
    description: '分享分析结果20次',
    icon: '📤',
    rarity: 'common',
  },
  multi_pet: {
    type: 'multi_pet',
    name: '多宠家庭',
    description: '创建2只及以上宠物档案',
    icon: '🐾🐾',
    rarity: 'common',
  },
  breed_collector: {
    type: 'breed_collector',
    name: '品种收藏家',
    description: '分析过5种以上不同品种的宠物',
    icon: '🧩',
    rarity: 'rare',
  },
  perfect_profile: {
    type: 'perfect_profile',
    name: '完美档案',
    description: '完整填写宠物健康档案（疫苗+病史+过敏）',
    icon: '📁',
    rarity: 'common',
  },
  annual_reviewer: {
    type: 'annual_reviewer',
    name: '年度回顾者',
    description: '在重要纪念日当天分析宠物情绪',
    icon: '📅',
    rarity: 'rare',
  },
  early_supporter: {
    type: 'early_supporter',
    name: '早期支持者',
    description: '注册时间前1000名用户',
    icon: '🌟',
    rarity: 'legendary',
  },
  data_master: {
    type: 'data_master',
    name: '数据达人',
    description: '查看情绪趋势图表超过30次',
    icon: '📊',
    rarity: 'common',
  },
  photo_master: {
    type: 'photo_master',
    name: '拍照高手',
    description: 'AI检测到宠物面部的照片占比超过95%',
    icon: '📸',
    rarity: 'rare',
  },
  all_day_owner: {
    type: 'all_day_owner',
    name: '全天候主人',
    description: '在一天内不同时段（早中晚）各分析1次',
    icon: '⏰',
    rarity: 'common',
  },
  pro_pioneer: {
    type: 'pro_pioneer',
    name: 'Pro先锋',
    description: '成为付费会员',
    icon: '👑',
    rarity: 'rare',
  },
  lifetime_companion: {
    type: 'lifetime_companion',
    name: '终身伴侣',
    description: '使用APP超过365天',
    icon: '♾️',
    rarity: 'legendary',
  },
};

// 检查并授予成就
export async function checkAndGrantAchievements(userId: string, trigger: string): Promise<string[]> {
  const newAchievements: string[] = [];

  // 获取用户现有成就
  const existingAchievements = await prisma.userAchievement.findMany({
    where: { userId },
    select: { badgeType: true },
  });
  const existingTypes = new Set(existingAchievements.map(a => a.badgeType));

  // 根据触发事件检查不同成就
  switch (trigger) {
    case 'analysis_completed':
      // 检查首次分析
      if (!existingTypes.has('first_analysis')) {
        await grantAchievement(userId, 'first_analysis');
        newAchievements.push('first_analysis');
      }

      // 检查累计分析100次
      const analysisCount = await prisma.emotionRecord.count({ where: { userId } });
      if (analysisCount >= 100 && !existingTypes.has('expert')) {
        await grantAchievement(userId, 'expert');
        newAchievements.push('expert');
      }

      // 检查连续7天分析
      await checkConsecutiveDays(userId, existingTypes, newAchievements);
      break;

    case 'pet_created':
      // 检查多宠家庭
      const petCount = await prisma.pet.count({ where: { userId } });
      if (petCount >= 2 && !existingTypes.has('multi_pet')) {
        await grantAchievement(userId, 'multi_pet');
        newAchievements.push('multi_pet');
      }
      break;

    case 'share_completed':
      // 检查社交达人
      const shareCount = await prisma.shareRecord.count({ where: { userId } });
      if (shareCount >= 20 && !existingTypes.has('social达人')) {
        await grantAchievement(userId, 'social达人');
        newAchievements.push('social达人');
      }
      break;

    case 'alert_responded':
      // 检查健康守护者
      const alertResponseCount = await prisma.healthAlert.count({
        where: { userId, userResponse: { not: null } },
      });
      if (alertResponseCount >= 3 && !existingTypes.has('health_guardian')) {
        await grantAchievement(userId, 'health_guardian');
        newAchievements.push('health_guardian');
      }
      break;
  }

  return newAchievements;
}

// 授予成就
async function grantAchievement(userId: string, badgeType: string) {
  await prisma.userAchievement.create({
    data: {
      userId,
      badgeType,
      earnedAt: new Date(),
    },
  });
}

// 检查连续天数
async function checkConsecutiveDays(
  userId: string,
  existingTypes: Set<string>,
  newAchievements: string[]
) {
  if (existingTypes.has('careful_observer')) return;

  const records = await prisma.emotionRecord.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true },
  });

  if (records.length < 7) return;

  // 检查最近7天是否每天都有记录
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dates = new Set<string>();
  records.forEach(r => {
    const date = new Date(r.createdAt);
    date.setHours(0, 0, 0, 0);
    dates.add(date.toISOString().split('T')[0]);
  });

  let consecutiveDays = 0;
  for (let i = 0; i < 7; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toISOString().split('T')[0];

    if (dates.has(dateStr)) {
      consecutiveDays++;
    } else {
      break;
    }
  }

  if (consecutiveDays >= 7) {
    await grantAchievement(userId, 'careful_observer');
    newAchievements.push('careful_observer');
  }
}

// 获取用户所有成就
export async function getUserAchievements(userId: string) {
  const achievements = await prisma.userAchievement.findMany({
    where: { userId },
    orderBy: { earnedAt: 'desc' },
  });

  return achievements.map(a => ({
    ...a,
    ...ACHIEVEMENTS[a.badgeType as keyof typeof ACHIEVEMENTS],
  }));
}
