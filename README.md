# BeadCraft - Taro H5 版本

**珠子图案生成器** - 将图像转换为 Perler 珠子艺术图案

## 项目架构

```
BeadCraft-8080 (Python FastAPI 独立项目)
├── 前端: Taro H5 (React 18)
├── 后端: Python FastAPI
├── 算法: LAB 色彩空间匹配
└── 端口: 8080
```

## 特性

✨ **完全独立** - 不依赖其他服务  
✨ **高质量算法** - LAB 色彩空间色彩匹配  
✨ **完整功能** - 生成、编辑、导出  
✨ **前后端一体** - Taro H5 + FastAPI  

## 快速开始

### 安装依赖

```bash
pip install -r requirements.txt
```

### 启动服务

```bash
python3.14 main.py
```

或使用启动脚本：

```bash
chmod +x run.sh
./run.sh
```

### 访问

- **本地**: http://localhost:8080
- **前端**: http://localhost:8080
- **API**: http://localhost:8080/api/*

## API 文档

### GET /api/palette
获取调色板数据

**响应**:
```json
{
  "colors": [
    {"code": "A1", "hex": "#FFF6D4", "rgb": [255, 246, 212], ...},
    ...
  ],
  "presets": {
    "221": {"codes": [...]}
  }
}
```

### POST /api/generate
生成珠子图案

**请求**:
```
Content-Type: multipart/form-data

file: <图片文件>
grid_width: 48
grid_height: 48
palette_preset: "221"
```

**响应**:
```json
{
  "session_id": "session-12345",
  "pixel_matrix": [[色代码], ...],
  "grid_size": {"width": 48, "height": 48},
  "color_summary": [
    {"code": "A14", "count": 61, "hex": "#FF6510", ...}
  ],
  "total_beads": 2304,
  "palette_preset": "221",
  "status": "success"
}
```

### POST /api/update_cell
更新单个珠子

**请求**:
```
session_id: "session-12345"
row: 10
col: 20
color_code: "B19"
```

### POST /api/export/png
导出为 PNG

### POST /api/export/pdf
导出为 PDF

## 项目结构

```
BeadCraft-8080-python/
├── main.py                # FastAPI 后端 + 色彩匹配算法
├── requirements.txt       # Python 依赖
├── run.sh                # 启动脚本
├── README.md             # 本文件
├── .gitignore           # Git 忽略配置
└── public/              # Taro H5 前端
    ├── index.html
    ├── app.js
    ├── style.css
    ├── i18n.js          # 国际化支持（中/英）
    ├── palette.json     # 221 种珠子颜色数据
    └── core/            # 图像处理库
```

## 技术栈

### 后端
- **FastAPI** - 现代化 Web 框架
- **Uvicorn** - ASGI 服务器
- **Pillow** - 图像处理
- **NumPy** - 数值计算和色彩空间转换
- **python-multipart** - 文件上传

### 前端
- **Taro** - 跨平台 UI 框架
- **React 18** - 视图层
- **Vanilla JavaScript** - 原生 JS 操作

## 色彩匹配算法

### LAB 色彩空间

使用 LAB 色彩空间而非 RGB，原因：

1. **符合人眼感知** - LAB 空间中的距离更接近主观色差感受
2. **均匀的感知** - 不同颜色的敏感度更均衡
3. **更高的质量** - 生成的珠子图案更逼真

### 处理流程

```
1. 读取图像 → 缩放到网格大小 (如 48x48)
2. 逐像素处理:
   - RGB → LAB 色彩空间转换
   - 计算到调色板所有颜色的欧几里得距离
   - 选择距离最小的珠子颜色
3. 统计颜色使用次数 (按频率排序)
4. 返回珠子网格 + 颜色统计
```

## 开发

### 修改前端

编辑 `public/` 目录中的文件，刷新浏览器即可看到更改。

### 修改后端

编辑 `main.py`，重启 FastAPI 服务。

### 添加依赖

```bash
pip install <package>
pip freeze > requirements.txt
```

## 部署

### Docker (推荐)

```bash
docker build -t beadcraft-taro:latest .
docker run -d -p 8080:8080 beadcraft-taro:latest
```

### 云服务器

```bash
# 克隆仓库
git clone <repo-url>
cd BeadCraft-8080-python

# 安装依赖
pip install -r requirements.txt

# 后台运行
nohup python3.14 main.py > app.log 2>&1 &
```

## 许可证

MIT

## 联系方式

- **GitHub**: https://github.com/TerryHank/BeadCraft-8080-python
