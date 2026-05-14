import jwt, { Secret } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

const JWT_SECRET: Secret = (process.env.JWT_SECRET || 'petmood-dev-secret') as Secret;
const ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '2h';
const REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '7d';

export interface TokenPayload {
  userId: string;
  phone?: string;
}

// 生成访问Token
export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXPIRY as any });
}

// 生成刷新Token
export function generateRefreshToken(): string {
  return uuidv4();
}

// 验证访问Token
export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}

// 计算刷新Token过期时间
export function getRefreshTokenExpiry(): Date {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 7); // 7天
  return expiry;
}
