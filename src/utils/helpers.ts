export function formatWhatsappLink(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, '');
  const fullNumber = digits.startsWith('55') ? digits : `55${digits}`;
  const encoded = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${fullNumber}${encoded}`;
}

export function formatDurationTimer(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) {
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Compresses a base64 image Data URL via Canvas if it exceeds maxChars,
 * preserving transparency for PNG/WebP when possible or falling back to JPEG
 * so Firestore documents stay safely under the 350,000-char blueprint limit.
 */
export function compressDataUrlIfNeeded(
  url: string,
  maxChars = 260000
): Promise<string> {
  if (!url || !url.startsWith('data:image/') || url.length <= maxChars) {
    return Promise.resolve(url);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: string) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(value);
    };
    const timer = window.setTimeout(() => finish(''), 5000);

    const img = new Image();
    img.onload = () => {
      let maxDim = 1000;
      const tryEncode = (dim: number, quality: number, mime: string): string => {
        let width = img.width;
        let height = img.height;
        if (width > dim || height > dim) {
          const ratio = Math.min(dim / width, dim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return '';
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);
        return canvas.toDataURL(mime, quality);
      };

      // Try WebP first (supports transparency + great compression), then JPEG
      let result = tryEncode(maxDim, 0.8, 'image/webp');
      if (!result || result.length > maxChars) {
        result = tryEncode(maxDim, 0.78, 'image/jpeg');
      }
      let quality = 0.65;
      while (result && result.length > maxChars && maxDim >= 360) {
        maxDim = Math.round(maxDim * 0.75);
        result = tryEncode(maxDim, quality, 'image/jpeg');
        quality = Math.max(0.4, quality - 0.1);
      }
      finish(result && result.length <= 340000 ? result : '');
    };
    img.onerror = () => finish('');
    img.src = url;
  });
}

/**
 * Reads an image file and compresses it if needed so the resulting Data URL
 * stays safely within the Firestore blueprint limit (350,000 chars).
 */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Falha ao ler arquivo de imagem.'));
        return;
      }
      const compressed = await compressDataUrlIfNeeded(reader.result, 260000);
      resolve(compressed);
    };
    reader.onerror = () => reject(new Error('Erro ao processar imagem.'));
    reader.readAsDataURL(file);
  });
}

export function generateId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '');
  return `${cleanPrefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function getUpcomingDates(
  count = 10
): { iso: string; weekday: string; day: string; month: string }[] {
  const result: { iso: string; weekday: string; day: string; month: string }[] = [];
  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  const start = new Date();
  let offset = 0;

  while (result.length < count) {
    const d = new Date(start);
    d.setDate(start.getDate() + offset);
    offset += 1;
    // Skip Sundays for studio scheduling
    if (d.getDay() === 0) continue;

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');

    result.push({
      iso: `${yyyy}-${mm}-${dd}`,
      weekday: weekdays[d.getDay()],
      day: dd,
      month: months[d.getMonth()],
    });
  }

  return result;
}
