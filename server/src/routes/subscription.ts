import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET /api/subscription/plans - 获取套餐列表
router.get('/plans', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 获取用户信息，判断是否可购买PLUS
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { memberType: true, plusEnabled: true },
    });

    const plans = [
      {
        id: 'free',
        name: '免费版',
        price: 0,
        period: '',
        features: [
          '每日3次分析',
          '最多2只宠物',
          '最近7天记录',
          '基础分享卡片',
          '紧急健康提醒',
        ],
        limitations: {
          dailyAnalysis: 3,
          maxPets: 2,
          historyDays: 7,
        },
      },
      {
        id: 'yearly',
        name: '普通年费',
        price: 29.9,
        period: '年',
        features: [
          '无限次分析',
          '最多5只宠物',
          '全部历史记录',
          '情绪趋势图表',
          'AI每周小结',
          '全部提醒级别',
          '无水印分享',
          'JSON数据导出',
        ],
        limitations: {
          dailyAnalysis: -1,
          maxPets: 5,
          historyDays: -1,
        },
      },
    ];

    // 仅对已购买普通年费且开启PLUS权限的用户显示PLUS套餐
    if (user && (user.memberType === 'yearly' || user.memberType === 'plus_yearly') && user.plusEnabled) {
      plans.push({
        id: 'plus_yearly',
        name: 'PLUS年费',
        price: 69.9,
        period: '年',
        features: [
          '包含普通年费全部功能',
          '最多20只宠物',
          '批量分析(50张)',
          'AI深度分析报告',
          '多宠物情绪对比',
          '情绪预测分析',
          'PDF报告导出',
          '优先客服支持',
        ],
        limitations: {
          dailyAnalysis: -1,
          maxPets: 20,
          historyDays: -1,
          batchAnalysis: 50,
        },
      });
    }

    res.json({ plans });
  } catch (error) {
    console.error('获取套餐列表错误:', error);
    res.status(500).json({ error: '获取套餐列表失败' });
  }
});

// POST /api/subscription/create-order - 创建订单
router.post('/create-order', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { planId } = req.body;

    if (!planId) {
      return res.status(400).json({ error: '请选择套餐' });
    }

    // 验证套餐是否有效
    const validPlans = ['yearly', 'plus_yearly'];
    if (!validPlans.includes(planId)) {
      return res.status(400).json({ error: '无效的套餐' });
    }

    // 获取用户信息
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { memberType: true, plusEnabled: true },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // PLUS套餐需要验证权限
    if (planId === 'plus_yearly') {
      if (user.memberType !== 'yearly' && user.memberType !== 'plus_yearly') {
        return res.status(400).json({ error: '请先购买普通年费套餐' });
      }
      if (!user.plusEnabled) {
        return res.status(403).json({ error: '您暂无购买PLUS套餐的权限' });
      }
    }

    // 计算金额
    const amount = planId === 'yearly' ? 29.9 : 69.9;

    // 创建订单
    const order = await prisma.order.create({
      data: {
        userId,
        planId,
        amount,
        status: 'pending',
      },
    });

    res.json({
      message: '订单创建成功',
      order: {
        id: order.id,
        planId: order.planId,
        amount: order.amount,
        status: order.status,
      },
    });
  } catch (error) {
    console.error('创建订单错误:', error);
    res.status(500).json({ error: '创建订单失败' });
  }
});

// POST /api/subscription/verify - 验证支付（Web版简化实现）
router.post('/verify', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { orderId, paymentMethod, paymentId } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: '缺少订单ID' });
    }

    // 查找订单
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return res.status(404).json({ error: '订单不存在' });
    }

    if (order.userId !== userId) {
      return res.status(403).json({ error: '无权操作此订单' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ error: '订单状态异常' });
    }

    // Web版简化：直接更新订单状态和会员
    // 生产环境需要对接真实支付回调验证
    const memberExpiry = new Date();
    memberExpiry.setFullYear(memberExpiry.getFullYear() + 1);

    // 更新订单状态
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'paid',
        paymentMethod: paymentMethod || 'web',
        paymentId: paymentId || `web_${Date.now()}`,
        paidAt: new Date(),
      },
    });

    // 更新用户会员状态
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        memberType: order.planId,
        memberExpiry,
      },
      select: {
        id: true,
        nickname: true,
        memberType: true,
        memberExpiry: true,
      },
    });

    res.json({
      message: '订阅成功',
      user,
    });
  } catch (error) {
    console.error('验证支付错误:', error);
    res.status(500).json({ error: '验证支付失败' });
  }
});

// GET /api/subscription/status - 查询订阅状态
router.get('/status', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        memberType: true,
        memberExpiry: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const isExpired = user.memberExpiry && new Date() > user.memberExpiry;

    res.json({
      memberType: isExpired ? 'free' : user.memberType,
      memberExpiry: user.memberExpiry,
      isActive: !isExpired && user.memberType !== 'free',
    });
  } catch (error) {
    console.error('查询订阅状态错误:', error);
    res.status(500).json({ error: '查询订阅状态失败' });
  }
});

export default router;
