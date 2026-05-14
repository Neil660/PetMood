import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';
import { respondAlertSchema } from '../utils/validators';
import {
  getUserAlerts,
  respondToAlert,
  markAlertAsRead,
  markAllAlertsAsRead,
} from '../services/alert.service';
import { checkAndGrantAchievements } from '../services/achievement.service';

const router = Router();

router.use(authMiddleware);

// GET /api/alerts - 获取提醒列表
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { unreadOnly } = req.query;

    const alerts = await getUserAlerts(userId, unreadOnly === 'true');

    res.json({ alerts });
  } catch (error) {
    console.error('获取提醒列表错误:', error);
    res.status(500).json({ error: '获取提醒列表失败' });
  }
});

// POST /api/alerts/:id/respond - 响应提醒
router.post('/:id/respond', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const alertId = req.params.id;

    // 验证输入
    const result = respondAlertSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const alert = await respondToAlert(
      alertId,
      userId,
      result.data.response,
      result.data.ignoreReason
    );

    // 检查成就
    await checkAndGrantAchievements(userId, 'alert_responded');

    res.json({ alert });
  } catch (error) {
    console.error('响应提醒错误:', error);
    res.status(500).json({ error: '响应提醒失败' });
  }
});

// POST /api/alerts/:id/read - 标记为已读
router.post('/:id/read', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const alertId = req.params.id;

    await markAlertAsRead(alertId, userId);

    res.json({ message: '已标记为已读' });
  } catch (error) {
    console.error('标记已读错误:', error);
    res.status(500).json({ error: '标记已读失败' });
  }
});

// POST /api/alerts/read-all - 标记所有为已读
router.post('/read-all', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    await markAllAlertsAsRead(userId);

    res.json({ message: '已全部标记为已读' });
  } catch (error) {
    console.error('全部标记已读错误:', error);
    res.status(500).json({ error: '全部标记已读失败' });
  }
});

// GET /api/alerts/history - 提醒历史
router.get('/history', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [alerts, total] = await Promise.all([
      prisma.healthAlert.findMany({
        where: { userId },
        include: {
          pet: { select: { id: true, name: true, type: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.healthAlert.count({ where: { userId } }),
    ]);

    res.json({
      alerts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('获取提醒历史错误:', error);
    res.status(500).json({ error: '获取提醒历史失败' });
  }
});

export default router;
