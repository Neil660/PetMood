import { prisma } from '../index';

// 健康提醒服务

// 检查是否需要触发健康提醒
export async function checkHealthAlerts(petId: string, userId: string) {
  // 获取最近的分析记录
  const recentRecords = await prisma.emotionRecord.findMany({
    where: { petId },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  if (recentRecords.length < 3) return null;

  // 检查连续异常情绪
  const negativeEmotions = ['anxious', 'fearful', 'needs_attention', 'angry'];
  const recentNegativeCount = recentRecords.slice(0, 3).filter(r =>
    negativeEmotions.includes(r.emotion)
  ).length;

  // 连续3次异常 → 轻度提醒
  if (recentNegativeCount >= 3) {
    // 检查是否已有未处理的提醒
    const existingAlert = await prisma.healthAlert.findFirst({
      where: {
        petId,
        userResponse: null,
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // 24小时内
      },
    });

    if (!existingAlert) {
      return await createHealthAlert(petId, userId, 'mild', 3);
    }
  }

  // 检查紧急情况（5次异常或单次高置信度需关注）
  const urgentNegativeCount = recentRecords.filter(r =>
    negativeEmotions.includes(r.emotion)
  ).length;

  if (urgentNegativeCount >= 5) {
    return await createHealthAlert(petId, userId, 'urgent', urgentNegativeCount);
  }

  // 单次高置信度需关注
  const highAttentionRecord = recentRecords.find(r =>
    r.emotion === 'needs_attention' && r.confidence > 90
  );

  if (highAttentionRecord) {
    return await createHealthAlert(petId, userId, 'urgent', 1);
  }

  return null;
}

// 创建健康提醒
async function createHealthAlert(
  petId: string,
  userId: string,
  level: 'mild' | 'urgent',
  triggerCount: number
) {
  const pet = await prisma.pet.findUnique({
    where: { id: petId },
    select: { name: true, type: true },
  });

  if (!pet) return null;

  const advice = level === 'mild'
    ? `${pet.name}最近的AI分析显示有一些焦虑特征。养护参考：给它一个安静舒适的环境，多陪伴它。`
    : `${pet.name}的AI分析结果提示您关注它的身体状态。养护参考：观察食欲、排泄物和精神状况。如有疑虑，建议咨询专业兽医。`;

  const alert = await prisma.healthAlert.create({
    data: {
      petId,
      userId,
      level,
      triggerCount,
      advice,
      isRead: false,
    },
  });

  return alert;
}

// 获取用户的健康提醒列表
export async function getUserAlerts(userId: string, unreadOnly = false) {
  const where: any = { userId };
  if (unreadOnly) {
    where.isRead = false;
  }

  const alerts = await prisma.healthAlert.findMany({
    where,
    include: {
      pet: {
        select: { id: true, name: true, type: true, avatar: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return alerts;
}

// 响应健康提醒
export async function respondToAlert(
  alertId: string,
  userId: string,
  response: string,
  ignoreReason?: string
) {
  const alert = await prisma.healthAlert.findFirst({
    where: { id: alertId, userId },
  });

  if (!alert) {
    throw new Error('提醒不存在');
  }

  return await prisma.healthAlert.update({
    where: { id: alertId },
    data: {
      userResponse: response,
      ignoreReason: response === 'ignored' ? ignoreReason : null,
      respondedAt: new Date(),
      isRead: true,
    },
  });
}

// 标记提醒为已读
export async function markAlertAsRead(alertId: string, userId: string) {
  return await prisma.healthAlert.updateMany({
    where: { id: alertId, userId },
    data: { isRead: true },
  });
}

// 标记所有提醒为已读
export async function markAllAlertsAsRead(userId: string) {
  return await prisma.healthAlert.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}
