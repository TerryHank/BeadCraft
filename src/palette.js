import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export class ArtkalPalette {
  constructor() {
    this.colors = [];
    this.presets = {};
    this.loadData();
  }

  loadData() {
    try {
      const dataDir = path.join(__dirname, '..', 'data');
      const colorsPath = path.join(dataDir, 'artkal_m_series.json');
      const presetsPath = path.join(dataDir, 'artkal_presets.json');

      if (fs.existsSync(colorsPath)) {
        const colorData = JSON.parse(fs.readFileSync(colorsPath, 'utf8'));
        this.colors = colorData.colors || colorData;
      }

      if (fs.existsSync(presetsPath)) {
        const presetData = JSON.parse(fs.readFileSync(presetsPath, 'utf8'));
        this.presets = presetData.presets || presetData;
      }
    } catch (err) {
      console.warn('Failed to load palette data:', err.message);
      this.colors = this.getDefaultColors();
    }
  }

  getColors() {
    return this.colors;
  }

  getPaletteData() {
    return {
      colors: this.colors,
      presets: this.presets,
      total_colors: this.colors.length
    };
  }

  getPresetColors(presetKey) {
    const preset = this.presets[presetKey];
    if (!preset) return this.colors;
    
    if (preset.codes) {
      return this.colors.filter(c => preset.codes.includes(c.code));
    }
    return this.colors;
  }

  findClosestColor(rgb) {
    let closest = null;
    let minDistance = Infinity;

    for (const color of this.colors) {
      const [r, g, b] = color.rgb || [255, 255, 255];
      const distance = this.colorDistance(rgb, [r, g, b]);
      
      if (distance < minDistance) {
        minDistance = distance;
        closest = color;
      }
    }

    return closest;
  }

  colorDistance(rgb1, rgb2) {
    const [r1, g1, b1] = rgb1;
    const [r2, g2, b2] = rgb2;
    return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
  }

  getDefaultColors() {
    // Basic Artkal colors fallback
    return [
      { code: 'H1', name: 'White', hex: '#FFFFFF', rgb: [255, 255, 255] },
      { code: 'H2', name: 'Black', hex: '#000000', rgb: [0, 0, 0] },
      { code: 'H3', name: 'Red', hex: '#FF0000', rgb: [255, 0, 0] },
      { code: 'H4', name: 'Green', hex: '#00FF00', rgb: [0, 255, 0] },
      { code: 'H5', name: 'Blue', hex: '#0000FF', rgb: [0, 0, 255] }
    ];
  }
}
