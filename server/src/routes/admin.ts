import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../index';
import { adminAuthMiddleware, generateAdminAccessToken } from '../middleware/adminAuth';

const router = Router();

// 管理员账号配置
const ADMIN_PHONE = '18144872599';
const ADMIN_PASSWORD = '20260509_app';

// POST /api/admin/login - 管理员登录
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ error: '请输入手机号和密码' });
    }

    // 查找管理员
    const admin = await prisma.admin.findUnique({
      where: { phone },
    });

    if (!admin) {
      return res.status(401).json({ error: '手机号或密码错误' });
    }

    if (!admin.isActive) {
      return res.status(403).json({ error: '管理员账号已被禁用' });
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, admin.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: '手机号或密码错误' });
    }

    // 更新最后登录时间
    await prisma.admin.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    // 生成Token
    const accessToken = generateAdminAccessToken({
      adminId: admin.id,
      phone: admin.phone,
      role: admin.role,
    });

    res.json({
      message: '登录成功',
      admin: {
        id: admin.id,
        phone: admin.phone,
        role: admin.role,
      },
      accessToken,
    });
  } catch (error) {
    console.error('管理员登录错误:', error);
    res.status(500).json({ error: '登录失败，请稍后重试' });
  }
});

// GET /api/admin/me - 获取当前管理员信息
router.get('/me', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const admin = await prisma.admin.findUnique({
      where: { id: req.admin!.adminId },
      select: {
        id: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        lastLoginAt: true,
      },
    });

    if (!admin) {
      return res.status(404).json({ error: '管理员不存在' });
    }

    res.json({ admin });
  } catch (error) {
    console.error('获取管理员信息错误:', error);
    res.status(500).json({ error: '获取信息失败' });
  }
});

// GET /api/admin/dashboard - 管理员后台统计数据
router.get('/dashboard', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    // 用户统计
    const totalUsers = await prisma.user.count();
    const paidUsers = await prisma.user.count({
      where: { memberType: { not: 'free' } },
    });
    const yearlyUsers = await prisma.user.count({
      where: { memberType: 'yearly' },
    });
    const plusUsers = await prisma.user.count({
      where: { memberType: 'plus_yearly' },
    });

    // 今日新增用户
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayNewUsers = await prisma.user.count({
      where: { createdAt: { gte: today } },
    });

    // 订单统计
    const totalOrders = await prisma.order.count({
      where: { status: 'paid' },
    });

    // 总收入
    const revenueResult = await prisma.order.aggregate({
      where: { status: 'paid' },
      _sum: { amount: true },
    });
    const totalRevenue = revenueResult._sum.amount || 0;

    // 今日收入
    const todayRevenue = await prisma.order.aggregate({
      where: {
        status: 'paid',
        paidAt: { gte: today },
      },
      _sum: { amount: true },
    });

    // 分析次数统计
    const totalAnalysis = await prisma.emotionRecord.count();
    const todayAnalysis = await prisma.emotionRecord.count({
      where: { createdAt: { gte: today } },
    });

    res.json({
      stats: {
        totalUsers,
        paidUsers,
        yearlyUsers,
        plusUsers,
        todayNewUsers,
        totalOrders,
        totalRevenue,
        todayRevenue: todayRevenue._sum.amount || 0,
        totalAnalysis,
        todayAnalysis,
        paidRate: totalUsers > 0 ? ((paidUsers / totalUsers) * 100).toFixed(1) : '0',
      },
    });
  } catch (error) {
    console.error('获取统计数据错误:', error);
    res.status(500).json({ error: '获取统计数据失败' });
  }
});

// GET /api/admin/users - 获取用户列表
router.get('/users', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '20', search = '', memberType = '' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 构建查询条件
    const where: any = {};

    if (search) {
      where.OR = [
        { phone: { contains: search as string } },
        { nickname: { contains: search as string } },
      ];
    }

    if (memberType && memberType !== 'all') {
      where.memberType = memberType as string;
    }

    // 查询用户
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          phone: true,
          nickname: true,
          avatar: true,
          memberType: true,
          memberExpiry: true,
          plusEnabled: true,
          createdAt: true,
          lastLoginAt: true,
          _count: {
            select: {
              pets: true,
              emotionRecords: true,
              orders: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      users,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    res.status(500).json({ error: '获取用户列表失败' });
  }
});

// GET /api/admin/users/:id - 获取用户详情
router.get('/users/:id', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        pets: {
          select: {
            id: true,
            name: true,
            type: true,
            breed: true,
          },
        },
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: {
            emotionRecords: true,
            pets: true,
            orders: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // 不返回密码
    const { password, ...userWithoutPassword } = user;

    res.json({ user: userWithoutPassword });
  } catch (error) {
    console.error('获取用户详情错误:', error);
    res.status(500).json({ error: '获取用户详情失败' });
  }
});

// PUT /api/admin/users/:id/member - 修改用户会员状态
router.put('/users/:id/member', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { memberType, memberExpiry, plusEnabled } = req.body;

    const updateData: any = {};

    if (memberType !== undefined) {
      updateData.memberType = memberType;
    }

    if (memberExpiry !== undefined) {
      updateData.memberExpiry = memberExpiry ? new Date(memberExpiry) : null;
    }

    if (plusEnabled !== undefined) {
      updateData.plusEnabled = plusEnabled;
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        phone: true,
        nickname: true,
        memberType: true,
        memberExpiry: true,
        plusEnabled: true,
      },
    });

    res.json({
      message: '会员状态已更新',
      user,
    });
  } catch (error) {
    console.error('修改会员状态错误:', error);
    res.status(500).json({ error: '修改会员状态失败' });
  }
});

// PUT /api/admin/users/:id/plus-toggle - 开启/关闭用户PLUS购买权限
router.put('/users/:id/plus-toggle', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: { plusEnabled: true },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { plusEnabled: !user.plusEnabled },
      select: {
        id: true,
        phone: true,
        nickname: true,
        plusEnabled: true,
      },
    });

    res.json({
      message: updatedUser.plusEnabled ? '已开启PLUS购买权限' : '已关闭PLUS购买权限',
      user: updatedUser,
    });
  } catch (error) {
    console.error('切换PLUS权限错误:', error);
    res.status(500).json({ error: '操作失败' });
  }
});

// PUT /api/admin/plus-global - 全局开启/关闭PLUS购买渠道
router.put('/plus-global', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const { enabled } = req.body;

    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ error: '参数错误' });
    }

    // 这里可以存储到配置表或环境变量
    // 为简化实现，我们使用一个特殊的配置记录
    const configKey = 'plus_channel_enabled';

    // 使用upsert更新配置
    await prisma.$executeRaw`
      INSERT OR REPLACE INTO Admin (id, phone, password, role, isActive, createdAt, updatedAt)
      VALUES ('config', ${configKey}, '', 'config', ${enabled}, datetime('now'), datetime('now'))
    `;

    res.json({
      message: enabled ? 'PLUS购买渠道已全局开启' : 'PLUS购买渠道已全局关闭',
      enabled,
    });
  } catch (error) {
    console.error('全局PLUS设置错误:', error);
    res.status(500).json({ error: '设置失败' });
  }
});

// GET /api/admin/orders - 获取订单列表
router.get('/orders', adminAuthMiddleware, async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '20', status = '' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (status && status !== 'all') {
      where.status = status as string;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              phone: true,
              nickname: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      orders,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json({ error: '获取订单列表失败' });
  }
});

// 初始化管理员账号（首次运行时调用）
export const initAdminAccount = async () => {
  try {
    const existingAdmin = await prisma.admin.findUnique({
      where: { phone: ADMIN_PHONE },
    });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await prisma.admin.create({
        data: {
          phone: ADMIN_PHONE,
          password: hashedPassword,
          role: 'super_admin',
        },
      });
      console.log('✅ 管理员账号初始化成功');
    }
  } catch (error) {
    console.error('❌ 管理员账号初始化失败:', error);
  }
};

export default router;
