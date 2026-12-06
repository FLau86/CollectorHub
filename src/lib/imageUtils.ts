/**
 * Compresses and resizes an image File using an offscreen <canvas>
 * to avoid localStorage QuotaExceededError while keeping crisp visuals.
 */
export interface CompressImageOptions {
  maxWidth: number;
  maxHeight?: number;
  quality?: number;
}

export function compressImageFile(
  file: File,
  { maxWidth, maxHeight, quality = 0.8 }: CompressImageOptions
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo seleccionado no es una imagen válida.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));

    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Formato de imagen inválido.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('No se pudo procesar la imagen seleccionada.'));

      img.onload = () => {
        try {
          let { width, height } = img;
          const targetMaxHeight = maxHeight ?? maxWidth;

          // Resize proportionally only if larger than target bounds
          const widthRatio = maxWidth / width;
          const heightRatio = targetMaxHeight / height;
          const ratio = Math.min(1, widthRatio, heightRatio);

          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrl);
            return;
          }

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          // Try WebP first for superior compression; fallback to JPEG if unsupported
          let compressed = canvas.toDataURL('image/webp', quality);
          if (!compressed.startsWith('data:image/webp')) {
            compressed = canvas.toDataURL('image/jpeg', quality);
          }

          resolve(compressed);
        } catch {
          reject(new Error('Error al comprimir la imagen.'));
        }
      };

      img.src = dataUrl;
    };

    reader.readAsDataURL(file);
  });
}
