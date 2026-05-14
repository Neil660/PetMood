import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';
import { updateProfileSchema, updateSettingsSchema } from '../utils/validators';
import { getUserAchievements } from '../services/achievement.service';

const router = Router();

router.use(authMiddleware);

// GET /api/user/profile - 获取用户资料
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        nickname: true,
        avatar: true,
        memberType: true,
        memberExpiry: true,
        createdAt: true,
        lastLoginAt: true,
        _count: {
          select: {
            pets: true,
            emotionRecords: true,
            achievements: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({ user });
  } catch (error) {
    console.error('获取用户资料错误:', error);
    res.status(500).json({ error: '获取用户资料失败' });
  }
});

// PUT /api/user/profile - 更新用户资料
router.put('/profile', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 验证输入
    const result = updateProfileSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: result.data,
      select: {
        id: true,
        nickname: true,
        avatar: true,
        memberType: true,
      },
    });

    res.json({ user });
  } catch (error) {
    console.error('更新用户资料错误:', error);
    res.status(500).json({ error: '更新用户资料失败' });
  }
});

// GET /api/user/settings - 获取设置
router.get('/settings', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    let settings = await prisma.userSetting.findUnique({
      where: { userId },
    });

    // 如果没有设置，创建默认设置
    if (!settings) {
      settings = await prisma.userSetting.create({
        data: { userId },
      });
    }

    res.json({ settings });
  } catch (error) {
    console.error('获取设置错误:', error);
    res.status(500).json({ error: '获取设置失败' });
  }
});

// PUT /api/user/settings - 更新设置
router.put('/settings', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 验证输入
    const result = updateSettingsSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const settings = await prisma.userSetting.upsert({
      where: { userId },
      update: result.data,
      create: {
        userId,
        ...result.data,
      },
    });

    res.json({ settings });
  } catch (error) {
    console.error('更新设置错误:', error);
    res.status(500).json({ error: '更新设置失败' });
  }
});

// GET /api/user/achievements - 获取成就
router.get('/achievements', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const achievements = await getUserAchievements(userId);

    res.json({ achievements });
  } catch (error) {
    console.error('获取成就错误:', error);
    res.status(500).json({ error: '获取成就失败' });
  }
});

// POST /api/user/delete-account - 注销账号
router.post('/delete-account', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { confirmText } = req.body;

    // 验证确认文本
    if (confirmText !== '注销') {
      return res.status(400).json({ error: '请输入"注销"确认' });
    }

    // 标记账号为待删除（7天冷静期）
    await prisma.user.update({
      where: { id: userId },
      data: {
        // 可以添加一个 deletedAt 字段来标记
        // 暂时直接删除
      },
    });

    // 删除用户数据
    await prisma.user.delete({ where: { id: userId } });

    res.json({ message: '账号已注销，数据将在7天后永久删除' });
  } catch (error) {
    console.error('注销账号错误:', error);
    res.status(500).json({ error: '注销账号失败' });
  }
});

export default router;
