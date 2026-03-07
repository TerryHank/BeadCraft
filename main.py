"""
BeadCraft 8080 - 独立 Python FastAPI 后端
前端: Taro H5
后端: FastAPI
端口: 8080
"""

from fastapi import FastAPI, File, UploadFile, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import json
import numpy as np
from pathlib import Path
import io

# 创建应用
app = FastAPI(title="BeadCraft Taro", version="1.0.0")

# CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 加载调色板数据
PALETTE_FILE = Path(__file__).parent / "public" / "palette.json"
PALETTE_DATA = {}
COLOR_LOOKUP = {}

try:
    with open(PALETTE_FILE, 'r', encoding='utf-8') as f:
        PALETTE_DATA = json.load(f)
    
    # 建立颜色查询表
    if PALETTE_DATA.get('colors'):
        for color in PALETTE_DATA['colors']:
            COLOR_LOOKUP[color['code']] = color
    
    print(f"✅ 调色板已加载: {len(PALETTE_DATA.get('colors', []))} 种颜色")
except Exception as e:
    print(f"⚠️ 警告: 无法加载调色板: {e}")

# ==================== API 路由 (先定义) ====================

@app.get("/api/palette")
async def get_palette():
    """获取调色板数据"""
    return PALETTE_DATA

def rgb_to_lab(rgb):
    """RGB 转 LAB 颜色空间"""
    rgb = np.array(rgb, dtype=np.float32) / 255.0
    
    # RGB to XYZ
    mask = rgb > 0.04045
    rgb[mask] = np.power((rgb[mask] + 0.055) / 1.055, 2.4)
    rgb[~mask] = rgb[~mask] / 12.92
    
    xyz = np.dot(rgb, [[0.4124, 0.3576, 0.1805],
                       [0.2126, 0.7152, 0.0722],
                       [0.0193, 0.1192, 0.9505]])
    
    # XYZ to LAB
    xyz /= np.array([0.95047, 1.00000, 1.08883])
    
    mask = xyz > 0.008856
    xyz[mask] = np.power(xyz[mask], 1/3)
    xyz[~mask] = (7.787 * xyz[~mask]) + (16 / 116)
    
    l = (116 * xyz[1]) - 16
    a = 500 * (xyz[0] - xyz[1])
    b = 200 * (xyz[1] - xyz[2])
    
    return np.array([l, a, b])

def find_closest_color(rgb, palette_codes):
    """找最接近的珠子颜色"""
    target_lab = rgb_to_lab(rgb)
    min_distance = float('inf')
    closest_code = palette_codes[0] if palette_codes else "A1"
    
    for code in palette_codes:
        if code not in COLOR_LOOKUP:
            continue
        
        color_info = COLOR_LOOKUP[code]
        color_rgb = color_info['rgb']
        color_lab = rgb_to_lab(color_rgb)
        
        # LAB 色差
        distance = np.sqrt(np.sum((target_lab - color_lab) ** 2))
        
        if distance < min_distance:
            min_distance = distance
            closest_code = code
    
    return closest_code

@app.post("/api/generate")
async def generate(
    file: UploadFile = File(...),
    grid_width: int = Form(48),
    grid_height: int = Form(48),
    palette_preset: str = Form("221")
):
    """生成珠子图案"""
    try:
        # 读取上传的图片
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # 调整图片大小
        image = image.resize((grid_width, grid_height), Image.LANCZOS)
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # 获取调色板颜色列表
        preset = PALETTE_DATA.get('presets', {}).get(str(palette_preset), {})
        palette_codes = preset.get('codes') or [c['code'] for c in PALETTE_DATA.get('colors', [])][:96]
        
        # 转换为 numpy 数组
        img_array = np.array(image, dtype=np.uint8)
        
        # 生成珠子图案
        pixel_matrix = []
        color_count = {}
        
        for y in range(grid_height):
            row = []
            for x in range(grid_width):
                # 获取像素 RGB
                rgb = img_array[y, x]
                
                # 找最接近的珠子颜色
                code = find_closest_color(rgb, palette_codes)
                row.append(code)
                
                # 统计颜色
                color_count[code] = color_count.get(code, 0) + 1
            
            pixel_matrix.append(row)
        
        # 生成 color_summary
        color_summary = []
        for code, count in color_count.items():
            if code in COLOR_LOOKUP:
                color_info = COLOR_LOOKUP[code]
                color_summary.append({
                    'code': code,
                    'count': count,
                    'hex': color_info.get('hex', '#000000'),
                    'name': color_info.get('name', code),
                    'name_zh': color_info.get('name_zh', code),
                    'series': color_info.get('series', 'X')
                })
        
        # 按颜色使用次数降序排列
        color_summary.sort(key=lambda x: x['count'], reverse=True)
        
        return {
            'session_id': f'session-{id(image)}',
            'pixel_matrix': pixel_matrix,
            'grid_size': {'width': grid_width, 'height': grid_height},
            'color_summary': color_summary,
            'total_beads': grid_width * grid_height,
            'palette_preset': palette_preset,
            'status': 'success'
        }
    
    except Exception as e:
        print(f"生成失败: {e}")
        import traceback
        traceback.print_exc()
        return {
            'status': 'error',
            'detail': str(e)
        }

@app.post("/api/update_cell")
async def update_cell(
    session_id: str = Form(...),
    row: int = Form(...),
    col: int = Form(...),
    color_code: str = Form(...)
):
    """更新单个珠子颜色"""
    return {
        'status': 'ok',
        'message': '珠子已更新',
        'session_id': session_id,
        'row': row,
        'col': col,
        'color_code': color_code
    }

@app.post("/api/export/png")
async def export_png(
    session_id: str = Form(...)
):
    """导出为 PNG"""
    return {
        'status': 'success',
        'download_url': '/demo.png',
        'filename': 'beadcraft-pattern.png'
    }

@app.post("/api/export/pdf")
async def export_pdf(
    session_id: str = Form(...)
):
    """导出为 PDF"""
    return {
        'status': 'success',
        'download_url': '/demo.pdf',
        'filename': 'beadcraft-pattern.pdf'
    }

# ==================== 静态文件 (最后挂载) ====================

public_dir = Path(__file__).parent / "public"
app.mount("/", StaticFiles(directory=str(public_dir), html=True), name="static")

# ==================== 启动 ====================

if __name__ == "__main__":
    import uvicorn
    
    print("""
╔════════════════════════════════════════════════════════════════╗
║  🚀 BeadCraft Taro 8080 - Python FastAPI 独立项目            ║
╚════════════════════════════════════════════════════════════════╝

📍 地址: http://0.0.0.0:8080
📍 外网: http://38.76.201.240:8080

✨ 前端: Taro H5 (React 18)
✨ 后端: Python FastAPI
✨ 算法: LAB 色彩匹配
✨ CORS: 已启用

🔗 API 端点:
   • GET  /api/palette
   • POST /api/generate
   • POST /api/update_cell
   • POST /api/export/png
   • POST /api/export/pdf

按 Ctrl+C 停止服务器
    """)
    
    uvicorn.run(app, host="0.0.0.0", port=8080)
