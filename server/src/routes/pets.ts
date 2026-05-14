import { Router, Request, Response } from 'express';
import { prisma } from '../index';
import { createPetSchema, updatePetSchema, addHealthRecordSchema } from '../utils/validators';
import { authMiddleware } from '../middleware/auth';
import { checkAndGrantAchievements } from '../services/achievement.service';

const router = Router();

// 所有路由需要认证
router.use(authMiddleware);

// GET /api/pets - 获取用户所有宠物
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const pets = await prisma.pet.findMany({
      where: { userId },
      include: {
        emotionRecords: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { emotion: true, confidence: true, createdAt: true },
        },
        _count: {
          select: { emotionRecords: true, healthRecords: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ pets });
  } catch (error) {
    console.error('获取宠物列表错误:', error);
    res.status(500).json({ error: '获取宠物列表失败' });
  }
});

// POST /api/pets - 创建宠物档案
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    // 验证输入
    const result = createPetSchema.safeParse(req.body);
    if (!result.success) {
      console.error('宠物创建验证失败:', JSON.stringify(result.error.errors, null, 2));
      console.error('请求体:', JSON.stringify(req.body, null, 2));
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const data = result.data;

    // 检查宠物数量限制
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { memberType: true, _count: { select: { pets: true } } },
    });

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const maxPets = getMaxPets(user.memberType);
    if (user._count.pets >= maxPets) {
      return res.status(403).json({
        error: `已达到宠物数量上限（${maxPets}只）`,
        message: '升级Pro会员可创建更多宠物档案',
      });
    }

    // 创建宠物
    const pet = await prisma.pet.create({
      data: {
        userId,
        name: data.name,
        type: data.type,
        breed: data.breed,
        gender: data.gender || 'unknown',
        birthday: data.birthday ? new Date(data.birthday) : null,
        weight: data.weight,
        bodyType: data.bodyType,
        isNeutered: data.isNeutered,
        specialMark: data.specialMark,
        personality: data.personality ? JSON.stringify(data.personality) : null,
        favoriteFood: data.favoriteFood,
        favoriteToy: data.favoriteToy,
        afraidOf: data.afraidOf,
        homeDate: data.homeDate ? new Date(data.homeDate) : null,
      },
    });

    // 检查成就
    await checkAndGrantAchievements(userId, 'pet_created');

    res.status(201).json({ pet });
  } catch (error) {
    console.error('创建宠物错误:', error);
    res.status(500).json({ error: '创建宠物失败' });
  }
});

// GET /api/pets/:id - 获取宠物详情
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const petId = req.params.id;

    const pet = await prisma.pet.findFirst({
      where: { id: petId, userId },
      include: {
        healthRecords: {
          orderBy: { date: 'desc' },
        },
        emotionRecords: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        healthAlerts: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        _count: {
          select: { emotionRecords: true },
        },
      },
    });

    if (!pet) {
      return res.status(404).json({ error: '宠物不存在' });
    }

    res.json({ pet });
  } catch (error) {
    console.error('获取宠物详情错误:', error);
    res.status(500).json({ error: '获取宠物详情失败' });
  }
});

// PUT /api/pets/:id - 更新宠物档案
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const petId = req.params.id;

    // 验证输入
    const result = updatePetSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    // 检查宠物是否存在
    const existingPet = await prisma.pet.findFirst({
      where: { id: petId, userId },
    });

    if (!existingPet) {
      return res.status(404).json({ error: '宠物不存在' });
    }

    const data = result.data;

    // 更新宠物
    const pet = await prisma.pet.update({
      where: { id: petId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.type && { type: data.type }),
        ...(data.breed && { breed: data.breed }),
        ...(data.gender && { gender: data.gender }),
        ...(data.birthday && { birthday: new Date(data.birthday) }),
        ...(data.weight !== undefined && { weight: data.weight }),
        ...(data.bodyType && { bodyType: data.bodyType }),
        ...(data.isNeutered !== undefined && { isNeutered: data.isNeutered }),
        ...(data.specialMark !== undefined && { specialMark: data.specialMark }),
        ...(data.personality && { personality: JSON.stringify(data.personality) }),
        ...(data.favoriteFood !== undefined && { favoriteFood: data.favoriteFood }),
        ...(data.favoriteToy !== undefined && { favoriteToy: data.favoriteToy }),
        ...(data.afraidOf !== undefined && { afraidOf: data.afraidOf }),
        ...(data.homeDate && { homeDate: new Date(data.homeDate) }),
      },
    });

    res.json({ pet });
  } catch (error) {
    console.error('更新宠物错误:', error);
    res.status(500).json({ error: '更新宠物失败' });
  }
});

// DELETE /api/pets/:id - 删除宠物档案
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const petId = req.params.id;

    // 检查宠物是否存在
    const pet = await prisma.pet.findFirst({
      where: { id: petId, userId },
    });

    if (!pet) {
      return res.status(404).json({ error: '宠物不存在' });
    }

    // 删除宠物（级联删除相关记录）
    await prisma.pet.delete({ where: { id: petId } });

    res.json({ message: '宠物档案已删除' });
  } catch (error) {
    console.error('删除宠物错误:', error);
    res.status(500).json({ error: '删除宠物失败' });
  }
});

// GET /api/pets/:id/health-records - 获取健康档案
router.get('/:id/health-records', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const petId = req.params.id;

    // 检查宠物是否存在
    const pet = await prisma.pet.findFirst({
      where: { id: petId, userId },
    });

    if (!pet) {
      return res.status(404).json({ error: '宠物不存在' });
    }

    const records = await prisma.petHealthRecord.findMany({
      where: { petId },
      orderBy: { date: 'desc' },
    });

    res.json({ records });
  } catch (error) {
    console.error('获取健康档案错误:', error);
    res.status(500).json({ error: '获取健康档案失败' });
  }
});

// POST /api/pets/:id/health-records - 添加健康记录
router.post('/:id/health-records', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const petId = req.params.id;

    // 验证输入
    const result = addHealthRecordSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    // 检查宠物是否存在
    const pet = await prisma.pet.findFirst({
      where: { id: petId, userId },
    });

    if (!pet) {
      return res.status(404).json({ error: '宠物不存在' });
    }

    const data = result.data;

    // 创建健康记录
    const record = await prisma.petHealthRecord.create({
      data: {
        petId,
        type: data.type,
        title: data.title,
        content: data.content,
        date: data.date ? new Date(data.date) : new Date(),
        expireDate: data.expireDate ? new Date(data.expireDate) : null,
        status: data.status || 'active',
      },
    });

    // 检查成就（完美档案）
    await checkPerfectProfile(userId, petId);

    res.status(201).json({ record });
  } catch (error) {
    console.error('添加健康记录错误:', error);
    res.status(500).json({ error: '添加健康记录失败' });
  }
});

// 辅助函数：获取最大宠物数量
function getMaxPets(memberType: string): number {
  switch (memberType) {
    case 'pro_monthly': return 5;
    case 'pro_yearly': return 10;
    case 'lifetime': return 20;
    default: return 2;
  }
}

// 辅助函数：检查完美档案成就
async function checkPerfectProfile(userId: string, petId: string) {
  const records = await prisma.petHealthRecord.findMany({
    where: { petId },
    select: { type: true },
  });

  const types = new Set(records.map(r => r.type));

  // 检查是否有疫苗、病史、过敏记录
  if (types.has('vaccine') && types.has('illness') && types.has('allergy')) {
    const existingAchievement = await prisma.userAchievement.findFirst({
      where: { userId, badgeType: 'perfect_profile' },
    });

    if (!existingAchievement) {
      await prisma.userAchievement.create({
        data: {
          userId,
          badgeType: 'perfect_profile',
        },
      });
    }
  }
}

export default router;
