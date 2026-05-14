import { Router, Request, Response } from 'express';
import path from 'path';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';
import { uploadSingle, uploadErrorHandler } from '../middleware/upload';
import { contentSafetyCheck } from '../middleware/contentSafety';
import { checkDailyAnalysisLimit, updateApiUsage } from '../middleware/rateLimit';
import { analyzePhoto } from '../services/ai.service';
import { generateCareAdvice, generateOneLineSummary } from '../services/advice.service';
import { getEmotionInfo, calculateEmotionScore } from '../services/emotion.service';
import { checkAndGrantAchievements } from '../services/achievement.service';
import { checkHealthAlerts } from '../services/alert.service';
import { addNoteSchema } from '../utils/validators';

const router = Router();

// 所有路由需要认证
router.use(authMiddleware);

// POST /api/analysis/upload - 上传照片并分析
router.post('/upload', uploadSingle, uploadErrorHandler, contentSafetyCheck, checkDailyAnalysisLimit, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const file = req.file;
    const petId = req.body.petId;

    if (!file) {
      return res.status(400).json({ error: '请上传照片' });
    }

    // 构建照片URL
    const photoUrl = `/uploads/${file.filename}`;

    // 执行AI分析
    const analysisResult = await analyzePhoto(file.path);

    // 如果未检测到宠物
    if (!analysisResult.hasPet) {
      return res.status(400).json({
        error: '未检测到宠物',
        message: '请拍摄或选择包含猫/狗面部的清晰照片',
      });
    }

    // 获取情绪信息
    const emotionInfo = getEmotionInfo(analysisResult.emotion);

    // 生成养护建议
    const petName = petId ? (await prisma.pet.findUnique({ where: { id: petId } }))?.name : undefined;
    const advice = generateCareAdvice(
      analysisResult.emotion,
      analysisResult.confidence,
      analysisResult.petType,
      petName
    );

    // 生成一句话总结
    const summary = generateOneLineSummary(analysisResult.emotion, analysisResult.petType);

    // 计算情绪评分
    const score = calculateEmotionScore(analysisResult.emotion, analysisResult.confidence);

    // 保存分析记录
    const record = await prisma.emotionRecord.create({
      data: {
        userId,
        petId: petId || null,
        photoUrl,
        emotion: analysisResult.emotion,
        confidence: analysisResult.confidence,
        details: JSON.stringify(analysisResult.details),
        advice: JSON.stringify(advice),
        isLowQuality: analysisResult.quality === 'low',
      },
    });

    // 更新API使用统计
    await updateApiUsage(userId);

    // 检查成就
    const newAchievements = await checkAndGrantAchievements(userId, 'analysis_completed');

    // 检查健康提醒（如果绑定了宠物）
    let healthAlert = null;
    if (petId) {
      healthAlert = await checkHealthAlerts(petId, userId);
    }

    res.status(201).json({
      record: {
        id: record.id,
        photoUrl,
        emotion: analysisResult.emotion,
        emotionLabel: emotionInfo.label,
        emotionIcon: emotionInfo.icon,
        emotionColor: emotionInfo.color,
        confidence: analysisResult.confidence,
        score,
        details: analysisResult.details,
        advice,
        summary,
        quality: analysisResult.quality,
        createdAt: record.createdAt,
      },
      newAchievements,
      healthAlert,
    });
  } catch (error) {
    console.error('分析错误:', error);
    res.status(500).json({ error: '分析失败，请稍后重试' });
  }
});

// GET /api/analysis/records - 获取分析记录列表
router.get('/records', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { petId, page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = { userId };
    if (petId) {
      where.petId = petId;
    }

    const [records, total] = await Promise.all([
      prisma.emotionRecord.findMany({
        where,
        include: {
          pet: {
            select: { id: true, name: true, type: true, avatar: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.emotionRecord.count({ where }),
    ]);

    res.json({
      records: records.map(r => ({
        ...r,
        details: r.details ? JSON.parse(r.details) : null,
        advice: r.advice ? JSON.parse(r.advice) : null,
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('获取记录错误:', error);
    res.status(500).json({ error: '获取记录失败' });
  }
});

// GET /api/analysis/records/:id - 获取分析详情
router.get('/records/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const recordId = req.params.id;

    const record = await prisma.emotionRecord.findFirst({
      where: { id: recordId, userId },
      include: {
        pet: {
          select: { id: true, name: true, type: true, avatar: true, breed: true },
        },
      },
    });

    if (!record) {
      return res.status(404).json({ error: '记录不存在' });
    }

    res.json({
      record: {
        ...record,
        details: record.details ? JSON.parse(record.details) : null,
        advice: record.advice ? JSON.parse(record.advice) : null,
      },
    });
  } catch (error) {
    console.error('获取记录详情错误:', error);
    res.status(500).json({ error: '获取记录详情失败' });
  }
});

// DELETE /api/analysis/records/:id - 删除分析记录
router.delete('/records/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const recordId = req.params.id;

    const record = await prisma.emotionRecord.findFirst({
      where: { id: recordId, userId },
    });

    if (!record) {
      return res.status(404).json({ error: '记录不存在' });
    }

    await prisma.emotionRecord.delete({ where: { id: recordId } });

    res.json({ message: '记录已删除' });
  } catch (error) {
    console.error('删除记录错误:', error);
    res.status(500).json({ error: '删除记录失败' });
  }
});

// POST /api/analysis/records/:id/note - 添加备注
router.post('/records/:id/note', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const recordId = req.params.id;

    // 验证输入
    const result = addNoteSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const record = await prisma.emotionRecord.findFirst({
      where: { id: recordId, userId },
    });

    if (!record) {
      return res.status(404).json({ error: '记录不存在' });
    }

    const updatedRecord = await prisma.emotionRecord.update({
      where: { id: recordId },
      data: { note: result.data.note },
    });

    res.json({ record: updatedRecord });
  } catch (error) {
    console.error('添加备注错误:', error);
    res.status(500).json({ error: '添加备注失败' });
  }
});

export default router;
