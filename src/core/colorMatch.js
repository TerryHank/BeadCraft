/**
 * CIE Lab Color Space Conversion and Palette Management
 * Ported from Python core/color_match.py
 */

const fs = require('fs');
const path = require('path');

// --- CIE Lab Color Space Conversion ---

function rgbToXyz(r, g, b) {
  // Normalize to [0, 1]
  let rLin = r / 255.0;
  let gLin = g / 255.0;
  let bLin = b / 255.0;

  // Inverse sRGB companding
  const linearize = (c) => {
    if (c > 0.04045) {
      return Math.pow((c + 0.055) / 1.055, 2.4);
    } else {
      return c / 12.92;
    }
  };

  rLin = linearize(rLin);
  gLin = linearize(gLin);
  bLin = linearize(bLin);

  // sRGB to XYZ (D65 illuminant)
  const x = rLin * 0.4124564 + gLin * 0.3575761 + bLin * 0.1804375;
  const y = rLin * 0.2126729 + gLin * 0.7151522 + bLin * 0.0721750;
  const z = rLin * 0.0193339 + gLin * 0.1191920 + bLin * 0.9503041;

  return [x, y, z];
}

function xyzToLab(x, y, z) {
  // D65 reference white
  const xn = 0.95047, yn = 1.00000, zn = 1.08883;

  const delta = 6.0 / 29.0;
  const f = (t) => {
    if (t > Math.pow(delta, 3)) {
      return Math.pow(t, 1.0 / 3.0);
    } else {
      return t / (3.0 * delta * delta) + 4.0 / 29.0;
    }
  };

  const fx = f(x / xn);
  const fy = f(y / yn);
  const fz = f(z / zn);

  const L = 116.0 * fy - 16.0;
  const a = 500.0 * (fx - fy);
  const b = 200.0 * (fy - fz);

  return [L, a, b];
}

function rgbToLab(r, g, b) {
  const [x, y, z] = rgbToXyz(r, g, b);
  return xyzToLab(x, y, z);
}

function rgbArrayToLab(rgbArray) {
  // rgbArray is array of [r, g, b] arrays
  return rgbArray.map(([r, g, b]) => {
    const [L, a, bVal] = rgbToLab(r, g, b);
    return [L, a, bVal];
  });
}

// --- Color Distance (Lab Euclidean) ---

function labDistance(lab1, lab2) {
  const dL = lab1[0] - lab2[0];
  const da = lab1[1] - lab2[1];
  const db = lab1[2] - lab2[2];
  return Math.sqrt(dL * dL + da * da + db * db);
}

// --- Palette Loading and Management ---

class ArtkalPalette {
  constructor(jsonPath = null, presetsPath = null) {
    if (!jsonPath) {
      jsonPath = path.join(__dirname, '..', 'data', 'artkal_m_series.json');
    }
    if (!presetsPath) {
      presetsPath = path.join(__dirname, '..', 'data', 'artkal_presets.json');
    }

    this.colors = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    this.presets = JSON.parse(fs.readFileSync(presetsPath, 'utf-8'));

    // Build lookup structures
    this._codeToColor = {};
    this._hexToColor = {};
    this._codeToIndex = {};
    this._labArray = null;

    this.colors.forEach((c, i) => {
      this._codeToColor[c.code] = c;
      this._hexToColor[c.hex.toUpperCase()] = c;
      this._codeToIndex[c.code] = i;
    });
  }

  get labArray() {
    if (!this._labArray) {
      const rgbArray = this.colors.map(c => c.rgb);
      this._labArray = rgbArrayToLab(rgbArray);
    }
    return this._labArray;
  }

  getByCode(code) {
    return this._codeToColor[code] || null;
  }

  getByHex(hexVal) {
    return this._hexToColor[hexVal.toUpperCase()] || null;
  }

  getIndexByCode(code) {
    return this._codeToIndex[code] !== undefined ? this._codeToIndex[code] : -1;
  }

  getPresetIndices(presetKey) {
    const preset = this.presets[presetKey];
    if (!preset || !preset.codes) {
      return null; // Full palette
    }

    const indices = [];
    for (const code of preset.codes) {
      const idx = this._codeToIndex[code];
      if (idx !== undefined && idx >= 0) {
        indices.push(idx);
      }
    }

    if (indices.length === 0) return null;
    return indices.sort((a, b) => a - b);
  }

  getPresetColors(presetKey) {
    const indices = this.getPresetIndices(presetKey);
    if (!indices) return this.colors;
    return indices.map(i => this.colors[i]);
  }

  findClosest(r, g, b, allowedIndices = null) {
    const labPixel = rgbToLab(r, g, b);
    const labPalette = allowedIndices 
      ? allowedIndices.map(i => this.labArray[i])
      : this.labArray;

    let minDist = Infinity;
    let minIdx = 0;

    for (let i = 0; i < labPalette.length; i++) {
      const dist = labDistance(labPixel, labPalette[i]);
      if (dist < minDist) {
        minDist = dist;
        minIdx = i;
      }
    }

    if (allowedIndices) {
      return this.colors[allowedIndices[minIdx]];
    }
    return this.colors[minIdx];
  }

  findClosestBatch(rgbPixels, allowedIndices = null) {
    const labPixels = rgbPixels.map(([r, g, b]) => rgbToLab(r, g, b));
    const labPalette = allowedIndices
      ? allowedIndices.map(i => this.labArray[i])
      : this.labArray;

    return labPixels.map(labPixel => {
      let minDist = Infinity;
      let minIdx = 0;

      for (let i = 0; i < labPalette.length; i++) {
        const dist = labDistance(labPixel, labPalette[i]);
        if (dist < minDist) {
          minDist = dist;
          minIdx = i;
        }
      }

      return allowedIndices ? allowedIndices[minIdx] : minIdx;
    });
  }

  selectTopNColors(rgbPixels, n, allowedIndices = null) {
    // Map all pixels to closest palette colors
    const allIndices = this.findClosestBatch(rgbPixels, allowedIndices);

    // Count frequency
    const freq = {};
    for (const idx of allIndices) {
      freq[idx] = (freq[idx] || 0) + 1;
    }

    // Sort by frequency descending and take top N
    const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
    const topN = sorted.slice(0, n).map(([idx]) => parseInt(idx));

    return topN.sort((a, b) => a - b);
  }
}

module.exports = {
  rgbToLab,
  rgbArrayToLab,
  labDistance,
  ArtkalPalette
};
