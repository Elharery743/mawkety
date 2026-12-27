import { formatNumber } from './prayerTimes';

const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

export interface FormattedDates {
  hijriDay: string;
  hijriMonthYear: string;
  hijriFull: string;
  gregorianFull: string;
  weekdayAr: string;
}

function gregorianToTabularHijri(date: Date): { day: number; month: number; year: number } {
  const jd =
    Math.floor(
      (1461 * (date.getFullYear() + 4800 + Math.floor((date.getMonth() + 1 - 14) / 12))) / 4
    ) +
    Math.floor(
      (367 * (date.getMonth() + 1 - 2 - 12 * Math.floor((date.getMonth() + 1 - 14) / 12))) / 12
    ) -
    Math.floor(
      (3 * Math.floor((date.getFullYear() + 4900 + Math.floor((date.getMonth() + 1 - 14) / 12)) / 100)) /
        4
    ) +
    date.getDate() -
    32075;

  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month: Math.max(1, Math.min(12, month)), year };
}

export function getFormattedDates(
  date: Date,
  hijriOffsetDays: number,
  useArabicIndic: boolean
): FormattedDates {
  const shifted = new Date(date.getTime() + hijriOffsetDays * 86400000);
  const weekdayAr = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(date);
  const gregRaw = new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  let hijriDayNum = '';
  let hijriMonth = '';
  let hijriYearNum = '';

  try {
    const formatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(shifted);
    hijriDayNum = parts.find((p) => p.type === 'day')?.value ?? '';
    hijriMonth = parts.find((p) => p.type === 'month')?.value ?? '';
    hijriYearNum = parts.find((p) => p.type === 'year')?.value ?? '';
  } catch {
    const fallback = gregorianToTabularHijri(shifted);
    hijriDayNum = String(fallback.day);
    hijriMonth = HIJRI_MONTHS_AR[fallback.month - 1];
    hijriYearNum = String(fallback.year);
  }

  if (!hijriDayNum || !hijriMonth || !hijriYearNum) {
    const fallback = gregorianToTabularHijri(shifted);
    hijriDayNum = String(fallback.day);
    hijriMonth = HIJRI_MONTHS_AR[fallback.month - 1];
    hijriYearNum = String(fallback.year);
  }

  const hijriDay = formatNumber(hijriDayNum, useArabicIndic);
  const hijriYear = formatNumber(hijriYearNum, useArabicIndic);

  // Normalize numerals in Gregorian date according to user toggle
  const normalize = (s: string) =>
    useArabicIndic
      ? formatNumber(s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))), true)
      : s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

  return {
    hijriDay,
    hijriMonthYear: `${hijriMonth} ${hijriYear} هـ`,
    hijriFull: `${hijriDay} ${hijriMonth} ${hijriYear} هـ`,
    gregorianFull: normalize(gregRaw),
    weekdayAr,
  };
}
