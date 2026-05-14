import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

// POST /api/share/generate - 生成分享记录
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { analysisId, platform, template } = req.body;

    if (!analysisId || !platform || !template) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    // 验证分析记录是否存在
    const record = await prisma.emotionRecord.findFirst({
      where: { id: analysisId, userId },
    });

    if (!record) {
      return res.status(404).json({ error: '分析记录不存在' });
    }

    // 创建分享记录
    const shareRecord = await prisma.shareRecord.create({
      data: {
        userId,
        analysisId,
        platform,
        template,
      },
    });

    res.status(201).json({ shareRecord });
  } catch (error) {
    console.error('生成分享记录错误:', error);
    res.status(500).json({ error: '生成分享记录失败' });
  }
});

// GET /api/share/records - 获取分享记录
router.get('/records', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [records, total] = await Promise.all([
      prisma.shareRecord.findMany({
        where: { userId },
        include: {
          analysis: {
            select: {
              id: true,
              emotion: true,
              confidence: true,
              photoUrl: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.shareRecord.count({ where: { userId } }),
    ]);

    res.json({
      records,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('获取分享记录错误:', error);
    res.status(500).json({ error: '获取分享记录失败' });
  }
});

export default router;
