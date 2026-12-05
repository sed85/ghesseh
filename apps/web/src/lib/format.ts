const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function normalizeIranMobile(input: string): string {
  const cleaned = toLatinDigits(input).replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+98') && cleaned.length === 13) {
    return `0${cleaned.slice(3)}`;
  }
  if (cleaned.startsWith('98') && cleaned.length === 12) {
    return `0${cleaned.slice(2)}`;
  }
  return cleaned;
}

export function isValidIranMobile(input: string): boolean {
  return /^09\d{9}$/.test(normalizeIranMobile(input));
}

/** Converts integer Rials (DB/API contract) to Tomans for user display */
export function rialToToman(amountRial: number): number {
  return Math.round(amountRial / 10);
}

export function formatTomanNumber(amountRial: number): string {
  const toman = rialToToman(amountRial);
  return toPersianDigits(toman.toLocaleString('en-US'));
}

export function formatToman(amountRial: number, freeLabel = 'رایگان'): string {
  if (amountRial <= 0) return freeLabel;
  return `${formatTomanNumber(amountRial)} تومان`;
}

export function numberToPersianWordsToman(amountRial: number): string {
  const toman = rialToToman(amountRial);
  if (toman <= 0) return 'رایگان';

  const thousands = Math.floor(toman / 1000);
  const remainder = toman % 1000;

  const ones = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
  const teens = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
  const tens = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
  const hundreds = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];

  const threeDigitWords = (n: number): string => {
    if (n === 0) return '';
    const parts: string[] = [];
    const h = Math.floor(n / 100);
    const rem = n % 100;
    if (h > 0) parts.push(hundreds[h]);
    if (rem >= 10 && rem <= 19) {
      parts.push(teens[rem - 10]);
    } else {
      const t = Math.floor(rem / 10);
      const o = rem % 10;
      if (t > 0) parts.push(tens[t]);
      if (o > 0) parts.push(ones[o]);
    }
    return parts.join(' و ');
  };

  const segments: string[] = [];
  if (thousands >= 1000) {
    const millions = Math.floor(thousands / 1000);
    const remThousands = thousands % 1000;
    segments.push(`${threeDigitWords(millions)} میلیون`);
    if (remThousands > 0) segments.push(`${threeDigitWords(remThousands)} هزار`);
  } else if (thousands > 0) {
    segments.push(`${threeDigitWords(thousands)} هزار`);
  }
  if (remainder > 0) {
    segments.push(threeDigitWords(remainder));
  }

  return `${segments.join(' و ')} تومان`;
}

export function formatDurationClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (v: number) => String(v).padStart(2, '0');
  const raw = hours > 0 ? `${hours}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  return toPersianDigits(raw);
}

export function formatDurationHuman(totalSec: number): string {
  const mins = Math.max(1, Math.round(totalSec / 60));
  if (mins < 60) {
    return `${toPersianDigits(mins)} دقیقه`;
  }
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (m === 0) return `${toPersianDigits(h)} ساعت`;
  return `${toPersianDigits(h)} ساعت و ${toPersianDigits(m)} دقیقه`;
}

export function formatJalaliDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      timeZone: 'Asia/Tehran',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatJalaliDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      timeZone: 'Asia/Tehran',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatCardMask(cardNumber: string): string {
  const clean = toLatinDigits(cardNumber).replace(/\D/g, '');
  const grouped = clean.replace(/(\d{4})(?=\d)/g, '$1-');
  return toPersianDigits(grouped);
}
