/** Downscale a picked image to a JPEG blob (square crop for avatars, or fit-inside for documents). */
export function resizeImage(file: File, max: number, square = false, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Choose an image file'));
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const s = square ? Math.min(img.width, img.height) : 0;
      const scale = square ? Math.min(1, max / s) : Math.min(1, max / Math.max(img.width, img.height));
      const w = square ? Math.round(s * scale) : Math.round(img.width * scale);
      const h = square ? w : Math.round(img.height * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d')!;
      if (square) ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, w, h);
      else ctx.drawImage(img, 0, 0, w, h);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process the image'))), 'image/jpeg', quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image')); };
    img.src = url;
  });
}
