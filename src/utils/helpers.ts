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

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Falha ao ler arquivo de imagem.'));
      }
    };
    reader.onerror = () => reject(new Error('Erro ao processar imagem.'));
    reader.readAsDataURL(file);
  });
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function getUpcomingDates(count = 10): { iso: string; weekday: string; day: string; month: string }[] {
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
