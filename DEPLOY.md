# BeadCraft NPM 版本 - 部署指南

## 📋 项目概述

**BeadCraft NPM 版本** 是一个完全可部署的 Node.js 应用：
- ✅ 原生 Node.js + Express 后端
- ✅ Vanilla JavaScript 前端 (UI 保持不变)
- ✅ npm 包管理
- ✅ Docker 容器化部署
- ✅ 云平台兼容

---

## 🚀 快速开始

### 本地开发

```bash
cd /home/terry/.openclaw/workspace/BeadCraft-npm

# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev

# 3. 访问
# 主页: http://localhost:8000
# API: http://localhost:8000/api/palette
```

### 本地生产

```bash
npm install
npm start

# 服务器运行在 http://0.0.0.0:8000
```

---

## 🐳 Docker 部署

### 方式 1: 单容器

```bash
cd /home/terry/.openclaw/workspace/BeadCraft-npm

# 构建镜像
docker build -t beadcraft:latest .

# 运行容器
docker run -p 8000:8000 -e NODE_ENV=production beadcraft:latest
```

### 方式 2: Docker Compose

```bash
docker-compose up -d

# 查看日志
docker-compose logs -f beadcraft

# 停止
docker-compose down
```

---

## ☁️ 云平台部署

### Render

```yaml
# render.yaml 配置 (已预设)
services:
  - type: web
    name: beadcraft
    runtime: node
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
```

### Heroku

```bash
heroku create beadcraft
git push heroku main
heroku open
```

### Railway / Fly.io

```bash
# 直接部署 (自动检测 package.json)
```

---

## 📦 package.json 依赖

```json
{
  "dependencies": {
    "express": "^4.18.2",      // Web 框架
    "cors": "^2.8.5",          // CORS 支持
    "multer": "^1.4.5-lts.1",  // 文件上传
    "sharp": "^0.33.0",        // 高性能图像处理
    "jimp": "^0.22.12"         // 图像操作库
  },
  "devDependencies": {
    "nodemon": "^3.0.2"        // 热重载开发
  }
}
```

---

## 🔧 项目结构

```
BeadCraft-npm/
├── server.js                # Express 应用入口
├── package.json             # 依赖定义
├── package-lock.json        # 依赖锁定版本
├── Dockerfile               # Docker 镜像配置
├── docker-compose.yml       # Docker Compose 配置
├── .gitignore              # Git 忽略规则
├── README.md               # 项目说明
├── DEPLOY.md               # 本部署指南
│
├── public/                 # 前端静态资源
│   ├── css/               # 样式表
│   │   └── style.css      # 主样式 (原始 UI)
│   └── static/            # JavaScript
│       ├── app.js         # 应用逻辑 (保持原样)
│       └── i18n.js        # 国际化 (保持原样)
│
├── views/                 # HTML 模板
│   └── index.html         # 主页 (原始 UI)
│
├── src/                   # 后端模块
│   ├── palette.js         # 色卡管理器
│   ├── imageProcessor.js  # 图像处理
│   └── core/              # 核心算法参考
│
├── data/                  # 数据文件
│   ├── artkal_m_series.json    # 221 种颜色
│   └── artkal_presets.json     # 5 个预设
│
└── logs/                  # 应用日志
```

---

## 🔌 API 端点

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/` | 主页 UI |
| GET | `/api/palette` | 调色板数据 |
| POST | `/api/generate` | 生成珠子图案 |
| POST | `/api/export/png` | 导出 PNG |
| POST | `/api/export/pdf` | 导出 PDF |
| GET | `/api/health` | 健康检查 |

### 示例请求

```bash
# 上传图像生成图案
curl -X POST http://localhost:8000/api/generate \
  -F "file=@image.jpg" \
  -F "grid_width=48" \
  -F "grid_height=48" \
  -F "palette_preset=221"

# 获取调色板
curl http://localhost:8000/api/palette | jq
```

---

## 📝 环境变量

```bash
# .env 文件
PORT=8000                    # 监听端口
NODE_ENV=production          # 运行环境
LOG_LEVEL=info               # 日志级别
```

---

## 🎯 前端 UI - 保持不变

✅ 原始 UI 完全保留：
- HTML: `views/index.html` (原样)
- CSS: `public/css/style.css` (原样)
- JS: `public/static/app.js` (原样)
- i18n: `public/static/i18n.js` (原样)

后端 API 接口保持兼容，前端无需修改！

---

## 🧪 测试

```bash
# 检查依赖
npm list

# 检查 package.json 有效性
npm ls --all

# 测试启动
npm start

# 验证 API
curl http://localhost:8000/api/health
```

---

## 🔍 故障排查

### 问题: `Module not found`
```bash
rm -rf node_modules package-lock.json
npm install
```

### 问题: 端口被占用
```bash
# 使用不同的端口
PORT=3000 npm start

# 或杀死占用进程
lsof -i :8000
kill -9 <PID>
```

### 问题: 图像处理失败
```bash
# 确保 Sharp 正确安装 (需要 libvips)
npm rebuild sharp
```

---

## 📊 性能优化

```bash
# 生产环境使用 Node cluster
npm install cluster

# 或使用 PM2 进程管理器
npm install -g pm2
pm2 start server.js -i max
```

---

## 🚀 持续部署 (CI/CD)

### GitHub Actions 示例

```yaml
name: Deploy to Render
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm test
      - run: git push heroku main
```

---

## ✅ 部署检查清单

- [ ] 依赖安装成功 (`npm install`)
- [ ] 本地启动成功 (`npm start`)
- [ ] API 响应正常 (`/api/health`)
- [ ] 前端 UI 加载成功 (`/`)
- [ ] 图像上传功能正常
- [ ] 导出 PNG 功能正常
- [ ] 调色板加载正常 (`/api/palette`)

---

## 📞 支持

如有问题，查看：
- README.md - 项目概述
- server.js - 后端代码
- package.json - 依赖定义
- 原始 Python 版: `/home/terry/.openclaw/workspace/BeadCraft`

---

**版本**: 1.0.0  
**创建日期**: 2026-03-06  
**维护者**: Cortana
