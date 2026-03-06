import Jimp from 'jimp';
import sharp from 'sharp';

export async function processImage(buffer, options) {
  try {
    const {
      grid_width = 48,
      grid_height = 48,
      palette = '221',
      contrast = 0,
      saturation = 0,
      dithering = false,
      mode = 'fixed_grid',
      pixel_size = 8,
      palette_data = []
    } = options;

    // Load image using Jimp
    const image = await Jimp.read(buffer);
    
    // Resize to grid
    const gridSize = {
      width: grid_width,
      height: grid_height
    };

    image.resize(grid_width, grid_height, Jimp.RESIZE_BEZIER);

    // Apply contrast if needed
    if (contrast !== 0) {
      image.contrast(contrast * 0.1);
    }

    // Apply saturation if needed
    if (saturation !== 0) {
      image.saturation(saturation * 0.1);
    }

    // Extract pixels and map to palette
    const colors = new Map();
    const pixelMatrix = [];
    let totalBeads = 0;

    for (let y = 0; y < grid_height; y++) {
      const row = [];
      for (let x = 0; x < grid_width; x++) {
        const pixelColor = Jimp.intToRGBA(image.getPixelColor(x, y));
        const [r, g, b] = [pixelColor.r, pixelColor.g, pixelColor.b];

        // Find closest palette color
        const closestColor = findClosestColor([r, g, b], palette_data);
        row.push(closestColor);

        // Count colors
        const code = closestColor.code || 'unknown';
        colors.set(code, (colors.get(code) || 0) + 1);
        totalBeads++;
      }
      pixelMatrix.push(row);
    }

    // Convert to base64 preview
    const previewBuffer = await image.getBuffer('image/png');
    const previewBase64 = `data:image/png;base64,${previewBuffer.toString('base64')}`;

    // Prepare color summary
    const colorSummary = Array.from(colors.entries()).map(([code, count]) => {
      const colorInfo = palette_data.find(c => c.code === code) || {};
      return {
        code,
        name: colorInfo.name || code,
        name_zh: colorInfo.name_zh || code,
        hex: colorInfo.hex || '#000000',
        count
      };
    }).sort((a, b) => b.count - a.count);

    return {
      preview: previewBase64,
      colors: colorSummary,
      pixelMatrix,
      gridSize,
      totalBeads,
      pngBuffer: previewBuffer,
      pdfBuffer: Buffer.from('') // Placeholder
    };
  } catch (err) {
    throw new Error(`Image processing failed: ${err.message}`);
  }
}

function findClosestColor(rgb, palette_data) {
  if (!palette_data || palette_data.length === 0) {
    return { code: 'H1', name: 'White', hex: '#FFFFFF', rgb: [255, 255, 255] };
  }

  let closest = palette_data[0];
  let minDistance = Infinity;

  for (const color of palette_data) {
    const [r, g, b] = color.rgb || [255, 255, 255];
    const distance = Math.sqrt(
      (rgb[0] - r) ** 2 + 
      (rgb[1] - g) ** 2 + 
      (rgb[2] - b) ** 2
    );

    if (distance < minDistance) {
      minDistance = distance;
      closest = color;
    }
  }

  return closest;
}
