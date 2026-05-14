import { Request, Response, NextFunction } from 'express';

// 内容安全审核中间件（开发阶段跳过，生产环境接入阿里云/网易易盾）
export async function contentSafetyCheck(req: Request, res: Response, next: NextFunction) {
  // 开发环境跳过审核
  if (process.env.NODE_ENV !== 'production') {
    return next();
  }

  // 生产环境接入内容安全API
  // TODO: 接入阿里云内容安全API或网易易盾
  // const accessKeyId = process.env.ALIYUN_CONTENT_SAFETY_ACCESS_KEY;
  // const accessKeySecret = process.env.ALIYUN_CONTENT_SAFETY_SECRET;

  // 临时实现：检查文件大小和基本格式
  if (req.file) {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(req.file.mimetype)) {
      return res.status(400).json({ error: '照片格式不支持' });
    }
  }

  next();
}

// 文本内容安全检查
export function textSafetyCheck(text: string): { safe: boolean; reason?: string } {
  // 开发环境的基础检查
  const forbiddenWords = ['暴力', '色情', '赌博', '毒品'];

  for (const word of forbiddenWords) {
    if (text.includes(word)) {
      return { safe: false, reason: `内容包含违规词汇: ${word}` };
    }
  }

  return { safe: true };
}
