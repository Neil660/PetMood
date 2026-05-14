import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { PrismaClient } from '@prisma/client';

// 导入路由
import authRoutes from './routes/auth';
import petRoutes from './routes/pets';
import analysisRoutes from './routes/analysis';
import timelineRoutes from './routes/timeline';
import alertRoutes from './routes/alerts';
import shareRoutes from './routes/share';
import userRoutes from './routes/user';
import subscriptionRoutes from './routes/subscription';
import adminRoutes, { initAdminAccount } from './routes/admin';

// 导入中间件
import { rateLimit } from './middleware/rateLimit';

dotenv.config();

export const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 4000;

// 请求日志中间件
app.use((req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  const fullUrl = req.originalUrl || req.url;

  // 请求开始
  console.log(`[${timestamp}] → ${req.method} ${fullUrl}`);

  // 响应结束时打印状态
  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const statusEmoji = status >= 400 ? '❌' : status >= 300 ? '⚠️' : '✅';
    console.log(`[${timestamp}] ${statusEmoji} ${req.method} ${fullUrl} → ${status} (${duration}ms)`);
  });

  next();
});

// 中间件
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:3001',
  ],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 静态文件（上传的图片）
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 全局限流
app.use('/api/', rateLimit(100, 60 * 1000)); // 每分钟最多100次请求

// 健康检查
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'PetMood API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/timeline', timelineRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/share', shareRoutes);
app.use('/api/user', userRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/admin', adminRoutes);

// 404处理
app.use((req, res) => {
  const timestamp = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  console.error(`[${timestamp}] ⚠️ 404 Not Found: ${req.method} ${req.url}`);
  res.status(404).json({ error: '接口不存在', path: req.url });
});

// 全局错误处理
app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const timestamp = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  console.error(`[${timestamp}] ❌ Server Error: ${req.method} ${req.url}`);
  console.error(`   Error Type: ${err.name || 'Unknown'}`);
  console.error(`   Error Message: ${err.message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(`   Stack Trace:`, err.stack);
  }
  res.status(err.status || 500).json({
    error: '服务器内部错误',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
    timestamp: new Date().toISOString(),
  });
});

// 启动服务 - 监听所有网络接口以支持局域网访问
app.listen(PORT, '0.0.0.0', async () => {
  const timestamp = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  console.log(`[${timestamp}] 🐾 PetMood API running on http://localhost:${PORT}`);
  console.log(`[${timestamp}] 📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`[${timestamp}] 🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`[${timestamp}] 📱 手机测试: http://<你的IP>:${PORT}`);
  console.log('─'.repeat(50));

  // 初始化管理员账号
  await initAdminAccount();
});

export default app;
