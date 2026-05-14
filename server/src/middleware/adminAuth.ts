import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';

const JWT_SECRET = process.env.JWT_SECRET || 'petmood-admin-secret-2026';

// 管理员JWT Payload接口
interface AdminJWTPayload {
  adminId: string;
  phone: string;
  role: string;
}

// 扩展Request类型
declare global {
  namespace Express {
    interface Request {
      admin?: AdminJWTPayload;
    }
  }
}

// 管理员认证中间件
export const adminAuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: '未提供管理员认证Token' });
    }

    const token = authHeader.substring(7);

    // 验证Token
    const decoded = jwt.verify(token, JWT_SECRET) as AdminJWTPayload;

    // 验证管理员是否存在且激活
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId },
    });

    if (!admin || !admin.isActive) {
      return res.status(401).json({ error: '管理员账号不存在或已被禁用' });
    }

    // 将管理员信息附加到请求
    req.admin = {
      adminId: admin.id,
      phone: admin.phone,
      role: admin.role,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ error: '无效的管理员Token' });
    }
    console.error('管理员认证错误:', error);
    return res.status(500).json({ error: '认证服务异常' });
  }
};

// 生成管理员AccessToken
export const generateAdminAccessToken = (payload: AdminJWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
};
