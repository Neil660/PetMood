# PetMood - AI宠物情绪翻译官

一款面向猫狗主人的AI宠物情绪识别与健康关注工具。通过拍照识别宠物面部表情，AI分析输出宠物当前情绪状态并给出养护参考建议。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Next.js 14 + React 18 + Ant Design 5 + Zustand + ECharts |
| 后端 | Node.js 20 + Express.js + TypeScript |
| 数据库 | SQLite（开发）/ PostgreSQL（生产） |
| ORM | Prisma 5 |
| AI分析 | 模拟分析（开发）/ Google Cloud Vision + Claude API（生产） |

## 项目结构

```
PetMood/
├── server/                 # 后端服务
│   ├── prisma/
│   │   └── schema.prisma   # 数据库模型定义
│   ├── src/
│   │   ├── index.ts        # 服务入口
│   │   ├── routes/         # API路由
│   │   ├── middleware/     # 中间件
│   │   ├── services/       # 业务服务
│   │   └── utils/          # 工具函数
│   ├── uploads/            # 上传文件目录
│   └── package.json
├── web/                    # 前端应用
│   ├── src/
│   │   ├── app/            # 页面（Next.js App Router）
│   │   ├── components/     # 组件
│   │   ├── store/          # 状态管理
│   │   ├── lib/            # 工具函数
│   │   └── styles/         # 样式
│   └── package.json
└── docs/                   # 文档
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 1. 安装依赖

```bash
npm run install:all
```

### 2. 初始化数据库

```bash
npm run db:generate
npm run db:push
```

### 3. 配置环境变量

编辑 `server/.env`：

```env
# 数据库
DATABASE_URL="file:./dev.db"

# JWT密钥（生产环境请修改）
JWT_SECRET="your-secret-key"

# AI API（可选，开发环境使用模拟分析）
GOOGLE_CLOUD_VISION_API_KEY=""
CLAUDE_API_KEY=""
```

### 4. 一键启动

```bash
npm run dev
```

启动后访问：
- 前端：http://localhost:3000
- 后端API：http://localhost:4000
- 健康检查：http://localhost:4000/health

### 5. 一键停止

```bash
npm run stop
```

---

### 单独启动（可选）

如需单独启动前端或后端：

```bash
# 仅启动后端（端口 4000）
npm run dev:server

# 仅启动前端（端口 3000）
npm run dev:web
```

### 其他命令

```bash
# 停止服务
npm run stop

# 构建生产版本
npm run build

# 启动生产版本
npm run start

# 打开数据库管理界面
npm run db:studio
```

## API 文档

### 认证接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录 |
| POST | `/api/auth/refresh` | 刷新Token |
| POST | `/api/auth/logout` | 登出 |
| GET | `/api/auth/me` | 获取当前用户 |

### 宠物管理

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/pets` | 获取宠物列表 |
| POST | `/api/pets` | 创建宠物 |
| GET | `/api/pets/:id` | 获取宠物详情 |
| PUT | `/api/pets/:id` | 更新宠物 |
| DELETE | `/api/pets/:id` | 删除宠物 |
| GET | `/api/pets/:id/health-records` | 获取健康记录 |
| POST | `/api/pets/:id/health-records` | 添加健康记录 |

### 情绪分析

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/analysis/upload` | 上传照片并分析 |
| GET | `/api/analysis/records` | 获取分析记录 |
| GET | `/api/analysis/records/:id` | 获取分析详情 |
| DELETE | `/api/analysis/records/:id` | 删除记录 |
| POST | `/api/analysis/records/:id/note` | 添加备注 |

### 时间线

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/timeline/daily` | 日视图数据 |
| GET | `/api/timeline/weekly` | 周视图数据 |
| GET | `/api/timeline/monthly` | 月视图数据 |
| GET | `/api/timeline/yearly` | 年视图数据 |
| GET | `/api/timeline/stats` | 统计数据 |

### 健康提醒

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/alerts` | 获取提醒列表 |
| POST | `/api/alerts/:id/respond` | 响应提醒 |
| POST | `/api/alerts/:id/read` | 标记已读 |
| POST | `/api/alerts/read-all` | 全部已读 |

### 用户

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/user/profile` | 获取用户资料 |
| PUT | `/api/user/profile` | 更新用户资料 |
| GET | `/api/user/settings` | 获取设置 |
| PUT | `/api/user/settings` | 更新设置 |
| GET | `/api/user/achievements` | 获取成就 |
| POST | `/api/user/delete-account` | 注销账号 |

### 订阅

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/subscription/plans` | 获取套餐列表 |
| POST | `/api/subscription/verify` | 验证支付 |
| GET | `/api/subscription/status` | 查询订阅状态 |

## 测试账号

开发环境可使用以下测试账号：

- 手机号：13800138000
- 密码：123456

## 生产环境部署

### 构建

```bash
# 构建后端
cd server
npm run build

# 构建前端
cd ../web
npm run build
```

### 环境变量（生产环境）

```env
# server/.env
DATABASE_URL="postgresql://user:password@host:5432/petmood"
JWT_SECRET="your-production-secret"
NODE_ENV="production"
GOOGLE_CLOUD_VISION_API_KEY="your-key"
CLAUDE_API_KEY="your-key"
ALIYUN_CONTENT_SAFETY_ACCESS_KEY="your-key"
ALIYUN_CONTENT_SAFETY_SECRET="your-secret"
```

## 相关文档

- [产品需求文档](docs/01-PetMood-AI宠物情绪翻译官.md)
- [全渠道上线可行性评估](docs/02-PetMood-全渠道上线可行性评估.md)

## 许可证

私有项目，未经授权禁止使用。

---

**PetMood** - 让每位猫狗主人都能"读懂"宠物的情绪 🐾
