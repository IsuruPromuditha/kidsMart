/**
 * Client-side garment dye engine.
 * Isolates the light studio backdrop via border flood-fill and applies a smooth
 * organic garment dye to only the textile pixels, preserving knit folds, shadows,
 * and natural wood buttons. Results are cached per (imageSrc + dyeHex).
 */

const recolorCache = new Map<string, string>();
const pendingJobs = new Map<string, Promise<string>>();

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export async function getRecoloredGarmentUrl(imageSrc: string, dyeHex: string): Promise<string> {
  if (dyeHex.toUpperCase() === '#FFFFFF') {
    return imageSrc;
  }

  const cacheKey = `${imageSrc}__${dyeHex.toUpperCase()}`;
  const cached = recolorCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const inFlight = pendingJobs.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  const job = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const targetWidth = Math.min(480, img.naturalWidth || 480);
        const aspect = (img.naturalHeight || 640) / (img.naturalWidth || 480);
        const targetHeight = Math.round(targetWidth * aspect);

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(imageSrc);
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        const frame = ctx.getImageData(0, 0, targetWidth, targetHeight);
        const data = frame.data;
        const total = targetWidth * targetHeight;

        // Sample average corner studio background color
        const corners = [
          0,
          (targetWidth - 1) * 4,
          (targetHeight - 1) * targetWidth * 4,
          ((targetHeight - 1) * targetWidth + (targetWidth - 1)) * 4,
        ];
        let bgR = 0;
        let bgG = 0;
        let bgB = 0;
        for (const idx of corners) {
          bgR += data[idx];
          bgG += data[idx + 1];
          bgB += data[idx + 2];
        }
        bgR /= corners.length;
        bgG /= corners.length;
        bgB /= corners.length;

        // Fast BFS flood-fill from edges to separate clean studio background from garment
        const isBg = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const tryPush = (x: number, y: number) => {
          const p = y * targetWidth + x;
          if (isBg[p]) return;
          const idx = p * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          // Studio grey backdrop has low warm-channel delta compared to cream cotton,
          // and lies close to sampled corner RGB.
          const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
          const warmth = r - b;
          if (dist < 42 && warmth < 16) {
            isBg[p] = 1;
            queue[tail++] = p;
          }
        };

        for (let x = 0; x < targetWidth; x++) {
          tryPush(x, 0);
          tryPush(x, targetHeight - 1);
        }
        for (let y = 0; y < targetHeight; y++) {
          tryPush(0, y);
          tryPush(targetWidth - 1, y);
        }

        while (head < tail) {
          const p = queue[head++];
          const x = p % targetWidth;
          const y = (p - x) / targetWidth;
          if (x > 0) tryPush(x - 1, y);
          if (x < targetWidth - 1) tryPush(x + 1, y);
          if (y > 0) tryPush(x, y - 1);
          if (y < targetHeight - 1) tryPush(x, y + 1);
        }

        // Build soft edge mask (0 = background, 1 = garment interior)
        const mask = new Float32Array(total);
        for (let i = 0; i < total; i++) {
          mask[i] = isBg[i] ? 0 : 1;
        }
        // Simple 1-pass box blur on mask for silky anti-aliased garment border
        const smoothMask = new Float32Array(total);
        for (let y = 1; y < targetHeight - 1; y++) {
          const row = y * targetWidth;
          for (let x = 1; x < targetWidth - 1; x++) {
            const p = row + x;
            smoothMask[p] =
              (mask[p - 1] +
                mask[p] +
                mask[p + 1] +
                mask[p - targetWidth] +
                mask[p + targetWidth]) /
              5;
          }
        }

        const [dyeR, dyeG, dyeB] = hexToRgb(dyeHex);

        for (let i = 0; i < total; i++) {
          const m = smoothMask[i];
          if (m <= 0.02) continue;

          const idx = i * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          // Preserve warm wooden corozo buttons & leather labels (high saturation warm brown)
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
          const isWoodAccent = sat > 0.28 && r > g && g > b && r < 215;
          if (isWoodAccent) continue;

          // Normalize brightness against natural cream cotton (~235) so dye tones stay rich & airy
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 238;
          const clampedLum = Math.min(1.06, Math.max(0.25, lum));

          const tintedR = Math.min(255, dyeR * clampedLum);
          const tintedG = Math.min(255, dyeG * clampedLum);
          const tintedB = Math.min(255, dyeB * clampedLum);

          // Blend slightly with original pixel luminance for natural fabric sheen
          const mix = m * 0.9;
          data[idx] = Math.round(r * (1 - mix) + tintedR * mix);
          data[idx + 1] = Math.round(g * (1 - mix) + tintedG * mix);
          data[idx + 2] = Math.round(b * (1 - mix) + tintedB * mix);
        }

        ctx.putImageData(frame, 0, 0);
        const resultUrl = canvas.toDataURL('image/jpeg', 0.9);
        recolorCache.set(cacheKey, resultUrl);
        resolve(resultUrl);
      } catch {
        resolve(imageSrc);
      } finally {
        pendingJobs.delete(cacheKey);
      }
    };
    img.onerror = () => {
      pendingJobs.delete(cacheKey);
      resolve(imageSrc);
    };
    img.src = imageSrc;
  });

  pendingJobs.set(cacheKey, job);
  return job;
}
