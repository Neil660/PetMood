import { Request, Response, NextFunction } from 'express';
import { prisma } from '../index';

// 简单的内存限流器
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// API限流中间件
export function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();

    let record = rateLimitStore.get(key);

    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + windowMs };
      rateLimitStore.set(key, record);
    }

    record.count++;

    if (record.count > maxRequests) {
      return res.status(429).json({
        error: '请求过于频繁，请稍后再试',
        retryAfter: Math.ceil((record.resetTime - now) / 1000),
      });
    }

    next();
  };
}

// 每日分析次数限制检查
export async function checkDailyAnalysisLimit(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: '未登录' });
  }

  const userId = req.user.userId;
  const today = new Date().toISOString().split('T')[0];

  try {
    // 获取用户会员类型
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { memberType: true },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // Pro会员无限制
    if (user.memberType !== 'free') {
      return next();
    }

    // 免费用户检查每日限制
    const usage = await prisma.apiUsage.findUnique({
      where: { userId_date: { userId, date: today } },
    });

    const dailyLimit = 1; // 免费用户每天1次
    const currentCount = usage?.count || 0;

    if (currentCount >= dailyLimit) {
      return res.status(403).json({
        error: '今日免费分析次数已用完',
        message: '升级Pro会员即可无限次分析',
        limit: dailyLimit,
        used: currentCount,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
}

// 更新API使用统计
export async function updateApiUsage(userId: string) {
  const today = new Date().toISOString().split('T')[0];

  await prisma.apiUsage.upsert({
    where: { userId_date: { userId, date: today } },
    update: {
      count: { increment: 1 },
      totalCount: { increment: 1 },
    },
    create: {
      userId,
      date: today,
      count: 1,
      totalCount: 1,
    },
  });
}

// 清理过期的限流记录（定期调用）
export function cleanupRateLimitStore() {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (now > record.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}
