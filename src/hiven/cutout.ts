export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load cutout: ${url}`));
    img.src = url;
  });
}

function erodeAlpha(src: Uint8Array<ArrayBuffer>, w: number, h: number): Uint8Array<ArrayBuffer> {
  const dst = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const idx = row + x;
      let m = src[idx];
      if (x > 0 && src[idx - 1] < m) m = src[idx - 1];
      if (x < w - 1 && src[idx + 1] < m) m = src[idx + 1];
      if (y > 0 && src[idx - w] < m) m = src[idx - w];
      if (y < h - 1 && src[idx + w] < m) m = src[idx + w];
      dst[idx] = m;
    }
  }
  return dst;
}

function featherAlpha(src: Uint8Array<ArrayBuffer>, w: number, h: number): Uint8Array<ArrayBuffer> {
  const dst = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const idx = row + x;
      let sum = 4 * src[idx];
      let count = 4;
      if (x > 0) {
        sum += src[idx - 1];
        count++;
      }
      if (x < w - 1) {
        sum += src[idx + 1];
        count++;
      }
      if (y > 0) {
        sum += src[idx - w];
        count++;
      }
      if (y < h - 1) {
        sum += src[idx + w];
        count++;
      }
      dst[idx] = Math.round(sum / count);
    }
  }
  return dst;
}

export async function prepareCutout(url: string, crop: CropRect): Promise<string> {
  try {
    const img = await loadImage(url);
    const scale = img.naturalWidth ? img.naturalWidth / 1024 : 1;
    const sx = Math.round(crop.x * scale);
    const sy = Math.round(crop.y * scale);
    const sw = Math.round(crop.w * scale);
    const sh = Math.round(crop.h * scale);

    const canvas = document.createElement('canvas');
    canvas.width = crop.w;
    canvas.height = crop.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return url;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, crop.w, crop.h);
    const imageData = ctx.getImageData(0, 0, crop.w, crop.h);
    const { data } = imageData;
    const len = crop.w * crop.h;

    let alpha: Uint8Array<ArrayBuffer> = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      alpha[i] = data[i * 4 + 3];
    }

    alpha = erodeAlpha(alpha, crop.w, crop.h);
    alpha = erodeAlpha(alpha, crop.w, crop.h);
    alpha = featherAlpha(alpha, crop.w, crop.h);

    for (let i = 0; i < len; i++) {
      data[i * 4 + 3] = alpha[i];
    }

    ctx.putImageData(imageData, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/webp', 0.92);
    });
    if (!blob) return url;
    return URL.createObjectURL(blob);
  } catch {
    return url;
  }
}
