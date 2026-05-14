import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// 套餐定义
const PLANS = [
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
    id: 'pro_monthly',
    name: 'Pro月费',
    price: 19.9,
    period: '月',
    features: [
      '每日10次分析',
      '最多5只宠物',
      '全部历史记录',
      '情绪趋势图表',
      'AI每周小结',
      '全部提醒级别',
      '无水印分享',
    ],
    limitations: {
      dailyAnalysis: 10,
      maxPets: 5,
      historyDays: -1,
    },
  },
  {
    id: 'pro_yearly',
    name: 'Pro年费',
    price: 199,
    period: '年',
    features: [
      '每日10次分析',
      '最多5只宠物',
      '全部历史记录',
      '情绪趋势图表',
      'AI每周小结',
      '全部提醒级别',
      '无水印分享',
      'JSON数据导出',
    ],
    limitations: {
      dailyAnalysis: 10,
      maxPets: 5,
      historyDays: -1,
    },
  },
  {
    id: 'plus_monthly',
    name: 'Plus月费',
    price: 49.9,
    period: '月',
    features: [
      '无限次分析',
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
  },
  {
    id: 'plus_yearly',
    name: 'Plus年费',
    price: 499,
    period: '年',
    features: [
      '无限次分析',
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
  },
];

// GET /api/subscription/plans - 获取套餐列表
router.get('/plans', authMiddleware, async (req: Request, res: Response) => {
  try {
    res.json({ plans: PLANS });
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

    const plan = PLANS.find(p => p.id === planId);
    if (!plan || plan.id === 'free') {
      return res.status(400).json({ error: '无效的套餐' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { memberType: true },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const order = await prisma.order.create({
      data: {
        userId,
        planId,
        amount: plan.price,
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

    // 计算有效期
    const memberExpiry = new Date();
    if (order.planId.includes('monthly')) {
      memberExpiry.setMonth(memberExpiry.getMonth() + 1);
    } else {
      memberExpiry.setFullYear(memberExpiry.getFullYear() + 1);
    }

    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'paid',
        paymentMethod: paymentMethod || 'web',
        paymentId: paymentId || `web_${Date.now()}`,
        paidAt: new Date(),
      },
    });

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
