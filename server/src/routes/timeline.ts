import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';
import { getEmotionInfo, calculateEmotionScore, generateEmotionSummary } from '../services/emotion.service';

const router = Router();

router.use(authMiddleware);

// GET /api/timeline/daily - 日视图数据
router.get('/daily', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { petId, date } = req.query;

    const targetDate = date ? new Date(date as string) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const where: any = {
      userId,
      createdAt: { gte: startOfDay, lte: endOfDay },
    };
    if (petId) where.petId = petId;

    const records = await prisma.emotionRecord.findMany({
      where,
      include: {
        pet: { select: { id: true, name: true, type: true, avatar: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // 计算日均评分
    const scores = records.map(r => calculateEmotionScore(r.emotion, r.confidence));
    const avgScore = scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
      : 0;

    // 生成情绪变化描述
    let moodChange = '';
    if (records.length > 1) {
      const firstEmotion = getEmotionInfo(records[0].emotion);
      const lastEmotion = getEmotionInfo(records[records.length - 1].emotion);
      moodChange = `${firstEmotion.label} → ${lastEmotion.label}`;
    }

    res.json({
      date: targetDate.toISOString().split('T')[0],
      records: records.map(r => ({
        ...r,
        emotionInfo: getEmotionInfo(r.emotion),
        score: calculateEmotionScore(r.emotion, r.confidence),
        details: r.details ? JSON.parse(r.details) : null,
      })),
      summary: {
        count: records.length,
        avgScore,
        moodChange,
      },
    });
  } catch (error) {
    console.error('获取日视图数据错误:', error);
    res.status(500).json({ error: '获取数据失败' });
  }
});

// GET /api/timeline/weekly - 周视图数据
router.get('/weekly', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { petId, startDate } = req.query;

    const start = startDate ? new Date(startDate as string) : getWeekStart();
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    const where: any = {
      userId,
      createdAt: { gte: start, lt: end },
    };
    if (petId) where.petId = petId;

    const records = await prisma.emotionRecord.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });

    // 按天分组
    const dailyData = groupRecordsByDay(records, start, 7);

    // 计算周统计
    const scores = records.map(r => calculateEmotionScore(r.emotion, r.confidence));
    const avgScore = scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
      : 0;

    // 情绪分布
    const distribution = getEmotionDistribution(records);

    res.json({
      startDate: start.toISOString().split('T')[0],
      endDate: new Date(end.getTime() - 1).toISOString().split('T')[0],
      dailyData,
      summary: {
        totalRecords: records.length,
        avgScore,
        distribution,
      },
    });
  } catch (error) {
    console.error('获取周视图数据错误:', error);
    res.status(500).json({ error: '获取数据失败' });
  }
});

// GET /api/timeline/monthly - 月视图数据
router.get('/monthly', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { petId, year, month } = req.query;

    const targetYear = parseInt(year as string) || new Date().getFullYear();
    const targetMonth = parseInt(month as string) || (new Date().getMonth() + 1);

    const start = new Date(targetYear, targetMonth - 1, 1);
    const end = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);

    const where: any = {
      userId,
      createdAt: { gte: start, lte: end },
    };
    if (petId) where.petId = petId;

    const records = await prisma.emotionRecord.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });

    // 按天分组（用于热力图）
    const dailyData = groupRecordsByDay(records, start, end.getDate());

    // 计算月统计
    const scores = records.map(r => calculateEmotionScore(r.emotion, r.confidence));
    const avgScore = scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
      : 0;

    // 情绪分布
    const distribution = getEmotionDistribution(records);

    // 生成AI小结
    const aiSummary = generateEmotionSummary(records);

    res.json({
      year: targetYear,
      month: targetMonth,
      dailyData,
      summary: {
        totalRecords: records.length,
        avgScore,
        distribution,
        aiSummary,
      },
    });
  } catch (error) {
    console.error('获取月视图数据错误:', error);
    res.status(500).json({ error: '获取数据失败' });
  }
});

// GET /api/timeline/yearly - 年视图数据
router.get('/yearly', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { petId, year } = req.query;

    const targetYear = parseInt(year as string) || new Date().getFullYear();
    const start = new Date(targetYear, 0, 1);
    const end = new Date(targetYear, 11, 31, 23, 59, 59, 999);

    const where: any = {
      userId,
      createdAt: { gte: start, lte: end },
    };
    if (petId) where.petId = petId;

    const records = await prisma.emotionRecord.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });

    // 按月分组
    const monthlyData = [];
    for (let m = 1; m <= 12; m++) {
      const monthStart = new Date(targetYear, m - 1, 1);
      const monthEnd = new Date(targetYear, m, 0, 23, 59, 59, 999);
      const monthRecords = records.filter(r => {
        const date = new Date(r.createdAt);
        return date >= monthStart && date <= monthEnd;
      });

      const scores = monthRecords.map(r => calculateEmotionScore(r.emotion, r.confidence));
      const avgScore = scores.length > 0
        ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
        : 0;

      monthlyData.push({
        month: m,
        records: monthRecords.length,
        avgScore,
        distribution: getEmotionDistribution(monthRecords),
      });
    }

    // 年度统计
    const scores = records.map(r => calculateEmotionScore(r.emotion, r.confidence));
    const avgScore = scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
      : 0;

    // 找出最开心的一天
    let happiestDay = null;
    if (records.length > 0) {
      const bestRecord = records.reduce((best, r) => {
        const score = calculateEmotionScore(r.emotion, r.confidence);
        const bestScore = calculateEmotionScore(best.emotion, best.confidence);
        return score > bestScore ? r : best;
      });
      happiestDay = {
        date: bestRecord.createdAt,
        emotion: bestRecord.emotion,
        score: calculateEmotionScore(bestRecord.emotion, bestRecord.confidence),
      };
    }

    res.json({
      year: targetYear,
      monthlyData,
      summary: {
        totalRecords: records.length,
        avgScore,
        happiestDay,
        distribution: getEmotionDistribution(records),
      },
    });
  } catch (error) {
    console.error('获取年视图数据错误:', error);
    res.status(500).json({ error: '获取数据失败' });
  }
});

// GET /api/timeline/stats - 统计数据
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { petId } = req.query;

    const where: any = { userId };
    if (petId) where.petId = petId;

    const [totalRecords, pets, recentRecords] = await Promise.all([
      prisma.emotionRecord.count({ where }),
      prisma.pet.count({ where: { userId } }),
      prisma.emotionRecord.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
    ]);

    // 最常出现的情绪
    const emotionCounts: Record<string, number> = {};
    recentRecords.forEach(r => {
      emotionCounts[r.emotion] = (emotionCounts[r.emotion] || 0) + 1;
    });
    const topEmotions = Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([emotion, count]) => ({
        emotion,
        label: getEmotionInfo(emotion).label,
        count,
        percentage: Math.round((count / recentRecords.length) * 100),
      }));

    // 健康指数
    const scores = recentRecords.map(r => calculateEmotionScore(r.emotion, r.confidence));
    const healthIndex = scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10)
      : 0;

    res.json({
      totalRecords,
      totalPets: pets,
      topEmotions,
      healthIndex,
    });
  } catch (error) {
    console.error('获取统计数据错误:', error);
    res.status(500).json({ error: '获取统计数据失败' });
  }
});

// 辅助函数
function getWeekStart(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const weekStart = new Date(now.setDate(diff));
  weekStart.setHours(0, 0, 0, 0);
  return weekStart;
}

function groupRecordsByDay(records: any[], startDate: Date, days: number) {
  const result = [];
  for (let i = 0; i < days; i++) {
    const dayStart = new Date(startDate);
    dayStart.setDate(dayStart.getDate() + i);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);

    const dayRecords = records.filter(r => {
      const date = new Date(r.createdAt);
      return date >= dayStart && date <= dayEnd;
    });

    const scores = dayRecords.map(r => calculateEmotionScore(r.emotion, r.confidence));
    const avgScore = scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
      : 0;

    result.push({
      date: dayStart.toISOString().split('T')[0],
      records: dayRecords.length,
      avgScore,
      distribution: getEmotionDistribution(dayRecords),
    });
  }
  return result;
}

function getEmotionDistribution(records: any[]) {
  const counts: Record<string, number> = {};
  records.forEach(r => {
    counts[r.emotion] = (counts[r.emotion] || 0) + 1;
  });

  return Object.entries(counts).map(([emotion, count]) => ({
    emotion,
    label: getEmotionInfo(emotion).label,
    count,
    percentage: Math.round((count / records.length) * 100),
  }));
}

export default router;
