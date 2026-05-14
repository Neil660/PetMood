import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../index';
import { registerSchema, loginSchema } from '../utils/validators';
import {
  generateAccessToken,
  generateRefreshToken,
  getRefreshTokenExpiry,
  verifyAccessToken,
} from '../utils/jwt';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// POST /api/auth/register - 手机号注册
router.post('/register', async (req: Request, res: Response) => {
  try {
    // 验证输入
    const result = registerSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const { phone, password, nickname } = result.data;

    // 检查手机号是否已注册
    const existingUser = await prisma.user.findUnique({ where: { phone } });
    if (existingUser) {
      return res.status(400).json({ error: '该手机号已注册' });
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await prisma.user.create({
      data: {
        phone,
        password: hashedPassword,
        nickname: nickname || `PetMood用户${phone.slice(-4)}`,
        memberType: 'free',
      },
    });

    // 创建用户设置
    await prisma.userSetting.create({
      data: { userId: user.id },
    });

    // 生成Token
    const accessToken = generateAccessToken({ userId: user.id, phone });
    const refreshToken = generateRefreshToken();

    // 保存刷新Token
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: getRefreshTokenExpiry(),
      },
    });

    res.status(201).json({
      message: '注册成功',
      user: {
        id: user.id,
        nickname: user.nickname,
        phone: user.phone,
        memberType: user.memberType,
      },
      accessToken,
      refreshToken,
    });
  } catch (error: any) {
    const timestamp = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    console.error(`[${timestamp}] ❌ 注册错误:`, {
      name: error.name,
      message: error.message,
      phone: req.body?.phone,
    });
    res.status(500).json({ error: '注册失败，请稍后重试' });
  }
});

// POST /api/auth/login - 手机号登录
router.post('/login', async (req: Request, res: Response) => {
  try {
    // 验证输入
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const { phone, password } = result.data;

    // 查找用户
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      return res.status(401).json({ error: '手机号或密码错误' });
    }

    // 验证密码
    if (!user.password) {
      return res.status(401).json({ error: '该账号未设置密码，请使用其他方式登录' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: '手机号或密码错误' });
    }

    // 更新最后登录时间
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // 生成Token
    const accessToken = generateAccessToken({ userId: user.id, phone });
    const refreshToken = generateRefreshToken();

    // 保存刷新Token
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: getRefreshTokenExpiry(),
      },
    });

    res.json({
      message: '登录成功',
      user: {
        id: user.id,
        nickname: user.nickname,
        phone: user.phone,
        avatar: user.avatar,
        memberType: user.memberType,
      },
      accessToken,
      refreshToken,
    });
  } catch (error: any) {
    const timestamp = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    console.error(`[${timestamp}] ❌ 登录错误:`, {
      name: error.name,
      message: error.message,
      phone: req.body?.phone,
    });
    res.status(500).json({ error: '登录失败，请稍后重试' });
  }
});

// POST /api/auth/refresh - 刷新Token
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: '缺少刷新Token' });
    }

    // 查找刷新Token
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!tokenRecord) {
      return res.status(401).json({ error: '无效的刷新Token' });
    }

    // 检查Token是否过期
    if (new Date() > tokenRecord.expiresAt) {
      await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });
      return res.status(401).json({ error: '刷新Token已过期，请重新登录' });
    }

    // 删除旧Token
    await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });

    // 生成新Token
    const newAccessToken = generateAccessToken({
      userId: tokenRecord.user.id,
      phone: tokenRecord.user.phone || undefined,
    });
    const newRefreshToken = generateRefreshToken();

    // 保存新刷新Token
    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: tokenRecord.user.id,
        expiresAt: getRefreshTokenExpiry(),
      },
    });

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error('刷新Token错误:', error);
    res.status(500).json({ error: '刷新失败，请重新登录' });
  }
});

// POST /api/auth/logout - 登出
router.post('/logout', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    // 删除刷新Token
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
      });
    }

    res.json({ message: '登出成功' });
  } catch (error) {
    console.error('登出错误:', error);
    res.status(500).json({ error: '登出失败' });
  }
});

// GET /api/auth/me - 获取当前用户信息
router.get('/me', authMiddleware, async (req: Request, res: Response) => {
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
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({ user });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ error: '获取用户信息失败' });
  }
});

export default router;
