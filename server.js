import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { ArtkalPalette } from './src/palette.js';
import { processImage } from './src/imageProcessor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));

// Multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

// Initialize palette
const palette = new ArtkalPalette();

// Session storage
const sessions = new Map();

// Routes

// Main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Palette API
app.get('/api/palette', (req, res) => {
  try {
    const data = palette.getPaletteData();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate pattern
app.post('/api/generate', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const {
      grid_width = 48,
      grid_height = 48,
      palette_preset = '221',
      contrast = 0,
      saturation = 0,
      dithering = false,
      mode = 'fixed_grid',
      pixel_size = 8
    } = req.body;

    // Process image
    const result = await processImage(req.file.buffer, {
      grid_width: parseInt(grid_width),
      grid_height: parseInt(grid_height),
      palette: palette_preset,
      contrast: parseFloat(contrast),
      saturation: parseFloat(saturation),
      dithering: dithering === 'true' || dithering === true,
      mode,
      pixel_size: parseInt(pixel_size),
      palette_data: palette.getColors()
    });

    // Store session
    const sessionId = generateSessionId();
    sessions.set(sessionId, result);

    // Clean up old sessions (keep last 100)
    if (sessions.size > 100) {
      const firstKey = sessions.keys().next().value;
      sessions.delete(firstKey);
    }

    res.json({
      session_id: sessionId,
      preview: result.preview,
      color_summary: result.colors,
      grid_size: result.gridSize,
      total_beads: result.totalBeads
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Export PNG
app.post('/api/export/png', async (req, res) => {
  try {
    const { session_id } = req.body;
    const result = sessions.get(session_id);

    if (!result) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Return PNG buffer
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', 'attachment; filename="beadcraft.png"');
    res.send(result.pngBuffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Export PDF
app.post('/api/export/pdf', async (req, res) => {
  try {
    const { session_id } = req.body;
    const result = sessions.get(session_id);

    if (!result) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="beadcraft.pdf"');
    res.send(result.pdfBuffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update cell
app.post('/api/update_cell', express.json(), (req, res) => {
  try {
    const { session_id, x, y, color_code } = req.body;
    const result = sessions.get(session_id);

    if (!result) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Update cell (implementation depends on your needs)
    result.updateCell(x, y, color_code);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0-npm',
    uptime: process.uptime()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Helper
function generateSessionId() {
  return Math.random().toString(36).substring(2, 10);
}

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ BeadCraft server running on http://0.0.0.0:${PORT}`);
  console.log(`📚 API docs: http://0.0.0.0:${PORT}/docs`);
  console.log(`🌐 Public: http://0.0.0.0:${PORT}/`);
});

export default app;
