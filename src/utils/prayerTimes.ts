import { CALCULATION_METHODS } from '../data/presets';
import { AppSettings, PrayerId, PrayerTimeEntry, SkyPhase } from '../types';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function sinDeg(d: number): number {
  return Math.sin(d * DEG2RAD);
}
function cosDeg(d: number): number {
  return Math.cos(d * DEG2RAD);
}
function tanDeg(d: number): number {
  return Math.tan(d * DEG2RAD);
}
function acosDeg(x: number): number {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}
function atan2Deg(y: number, x: number): number {
  return Math.atan2(y, x) * RAD2DEG;
}
function arccotDeg(x: number): number {
  return Math.atan(1 / x) * RAD2DEG;
}
function fixAngle(a: number): number {
  return ((a % 360) + 360) % 360;
}
function fixHour(h: number): number {
  return ((h % 24) + 24) % 24;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { declination: number; eqTime: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sinDeg(g) + 0.02 * sinDeg(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = atan2Deg(cosDeg(e) * sinDeg(L), cosDeg(L)) / 15;
  const eqTime = q / 15 - fixHour(RA);
  const declination = Math.asin(Math.max(-1, Math.min(1, sinDeg(e) * sinDeg(L)))) * RAD2DEG;
  return { declination, eqTime };
}

function hourAngleForAltitude(lat: number, decl: number, angleDeg: number): number {
  const numerator = -sinDeg(angleDeg) - sinDeg(lat) * sinDeg(decl);
  const denominator = cosDeg(lat) * cosDeg(decl);
  return acosDeg(numerator / denominator) / 15;
}

export function toArabicIndicDigits(str: string): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return str.replace(/\d/g, (d) => map[Number(d)]);
}

export function formatNumber(val: string | number, useArabicIndic: boolean): string {
  const s = String(val);
  return useArabicIndic ? toArabicIndicDigits(s) : s;
}

export function formatMinutesToTime(
  totalMinutes: number,
  use24Hour: boolean,
  useArabicIndic: boolean
): string {
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(norm / 60);
  const m = norm % 60;
  const mm = String(m).padStart(2, '0');
  if (use24Hour) {
    const hh = String(h24).padStart(2, '0');
    return formatNumber(`${hh}:${mm}`, useArabicIndic);
  }
  const period = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const hh = String(h12).padStart(2, '0');
  return `${formatNumber(`${hh}:${mm}`, useArabicIndic)} ${period}`;
}

export function formatCountdown(secondsLeft: number, useArabicIndic: boolean): string {
  const safe = Math.max(0, Math.floor(secondsLeft));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const str = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return formatNumber(str, useArabicIndic);
}

export interface ComputedDayPrayers {
  entries: PrayerTimeEntry[];
  map: Record<PrayerId, number>;
  preDhuhrMinutes: number;
  nextEntry: PrayerTimeEntry;
  secondsToNext: number;
  currentSkyPhase: SkyPhase;
  dayProgress: number; // 0..1 across 24h
  sunArcProgress: number | null; // 0..1 between sunrise and maghrib
}

export function computePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  tzOffsetHours: number,
  settings: AppSettings
): ComputedDayPrayers {
  const method = CALCULATION_METHODS[settings.calculationMethod] || CALCULATION_METHODS.egypt;
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const { declination, eqTime } = sunPosition(jd + 0.5);

  const solarNoon = fixHour(12 + tzOffsetHours - lng / 15 - eqTime);
  const sunriseH = solarNoon - hourAngleForAltitude(lat, declination, 0.833);
  const sunsetH = solarNoon + hourAngleForAltitude(lat, declination, 0.833);
  const fajrH = solarNoon - hourAngleForAltitude(lat, declination, method.fajrAngle);

  const shadowFactor = settings.asrSchool === 'hanafi' ? 2 : 1;
  const asrAlt = arccotDeg(shadowFactor + Math.abs(tanDeg(lat - declination)));
  const asrH = solarNoon + hourAngleForAltitude(lat, declination, -asrAlt);

  const ishaH =
    method.ishaMinutes !== undefined
      ? sunsetH + method.ishaMinutes / 60
      : solarNoon + hourAngleForAltitude(lat, declination, method.ishaAngle ?? 17.5);

  const fajrMin = Math.round(fajrH * 60) + settings.offsets.fajr;
  const sunriseMin = Math.round(sunriseH * 60) + settings.offsets.sunrise;
  // Duha defaults to 20 minutes (ثلث ساعة) after Sunrise and is adjustable by the user
  const duhaMin = sunriseMin + settings.offsets.duha;
  const dhuhrMin = Math.round(solarNoon * 60) + settings.offsets.dhuhr;
  const asrMin = Math.round(asrH * 60) + settings.offsets.asr;
  const maghribMin = Math.round(sunsetH * 60) + settings.offsets.maghrib;
  const ishaMin = Math.round(ishaH * 60) + settings.offsets.isha;

  const map: Record<PrayerId, number> = {
    fajr: fajrMin,
    sunrise: sunriseMin,
    duha: duhaMin,
    dhuhr: dhuhrMin,
    asr: asrMin,
    maghrib: maghribMin,
    isha: ishaMin,
  };

  const nowSeconds =
    date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
  const nowMinutes = nowSeconds / 60;

  const rawList: { id: PrayerId; nameAr: string; subtitleAr: string; minutes: number; isObligatory: boolean }[] = [
    { id: 'fajr', nameAr: 'الفجر', subtitleAr: 'بداية اليوم', minutes: fajrMin, isObligatory: true },
    { id: 'sunrise', nameAr: 'الشروق', subtitleAr: 'طلوع الشمس', minutes: sunriseMin, isObligatory: false },
    {
      id: 'duha',
      nameAr: 'صلاة الضحى',
      subtitleAr: `بعد الشروق بـ ${formatNumber(settings.offsets.duha, settings.useArabicIndicDigits)} دقيقة`,
      minutes: duhaMin,
      isObligatory: false,
    },
    { id: 'dhuhr', nameAr: 'الظهر', subtitleAr: 'زوال الشمس', minutes: dhuhrMin, isObligatory: true },
    { id: 'asr', nameAr: 'العصر', subtitleAr: 'وقت العصر', minutes: asrMin, isObligatory: true },
    { id: 'maghrib', nameAr: 'المغرب', subtitleAr: 'غروب الشمس', minutes: maghribMin, isObligatory: true },
    { id: 'isha', nameAr: 'العشاء', subtitleAr: 'سكون الليل', minutes: ishaMin, isObligatory: true },
  ];

  // Determine next upcoming prayer (including Duha so users clearly track it)
  let nextIndex = rawList.findIndex((p) => p.minutes > nowMinutes);
  let secondsToNext = 0;
  if (nextIndex === -1) {
    nextIndex = 0; // Tomorrow's Fajr
    secondsToNext = (1440 - nowMinutes + rawList[0].minutes) * 60;
  } else {
    secondsToNext = (rawList[nextIndex].minutes - nowMinutes) * 60;
  }

  const afterIshaTonight = nowMinutes >= rawList[rawList.length - 1].minutes;
  const entries: PrayerTimeEntry[] = rawList.map((item, idx) => ({
    ...item,
    formatted: formatMinutesToTime(item.minutes, settings.use24Hour, settings.useArabicIndicDigits),
    isPassed: afterIshaTonight ? true : item.minutes <= nowMinutes,
    isNext: idx === nextIndex,
  }));

  // Sky phase progression:
  // dawn (orange): 15 min before Fajr until 75 min after Sunrise
  // day (blue): after dawn until 45 min before Maghrib
  // sunset (warm): 45 min before Maghrib until 20 min after Maghrib (or Isha start)
  // night (deep blue): after sunset until next dawn
  let currentSkyPhase: SkyPhase = 'night';
  if (nowMinutes >= fajrMin - 15 && nowMinutes < sunriseMin + 75) {
    currentSkyPhase = 'dawn';
  } else if (nowMinutes >= sunriseMin + 75 && nowMinutes < maghribMin - 45) {
    currentSkyPhase = 'day';
  } else if (nowMinutes >= maghribMin - 45 && nowMinutes < ishaMin) {
    currentSkyPhase = 'sunset';
  } else {
    currentSkyPhase = 'night';
  }

  const preDhuhrMinutes = dhuhrMin - 60;
  const sunArcProgress =
    nowMinutes >= sunriseMin && nowMinutes <= maghribMin
      ? Math.max(0, Math.min(1, (nowMinutes - sunriseMin) / Math.max(1, maghribMin - sunriseMin)))
      : null;

  return {
    entries,
    map,
    preDhuhrMinutes,
    nextEntry: entries[nextIndex],
    secondsToNext,
    currentSkyPhase,
    dayProgress: nowMinutes / 1440,
    sunArcProgress,
  };
}

export function getSkyTheme(phase: SkyPhase): {
  labelAr: string;
  gradientStyle: string;
  surfaceClass: string;
  accentHex: string;
  softTextClass: string;
  metaTextClass: string;
  borderClass: string;
  isLightSky: boolean;
} {
  switch (phase) {
    case 'dawn':
      return {
        labelAr: 'فجر برتقالي',
        gradientStyle:
          'linear-gradient(160deg, #1b2848 0%, #4b3158 28%, #a64f47 62%, #e68c4d 88%, #f6bc73 100%)',
        surfaceClass: 'bg-[#1c1322]/45 border-white/15 backdrop-blur-md',
        accentHex: '#f6bc73',
        softTextClass: 'text-amber-50/90',
        metaTextClass: 'text-amber-100/75',
        borderClass: 'border-amber-200/20',
        isLightSky: false,
      };
    case 'day':
      return {
        labelAr: 'نهار أزرق',
        gradientStyle:
          'linear-gradient(160deg, #0b4f8c 0%, #1572b6 42%, #2f96d1 74%, #64bce4 100%)',
        surfaceClass: 'bg-[#082c50]/38 border-white/20 backdrop-blur-md',
        accentHex: '#ffe59c',
        softTextClass: 'text-sky-50/95',
        metaTextClass: 'text-sky-100/80',
        borderClass: 'border-white/20',
        isLightSky: false,
      };
    case 'sunset':
      return {
        labelAr: 'غروب دافئ',
        gradientStyle:
          'linear-gradient(160deg, #1f1b3c 0%, #5c2747 35%, #a8423f 68%, #de7741 90%, #f1a85f 100%)',
        surfaceClass: 'bg-[#1f0f1d]/45 border-white/15 backdrop-blur-md',
        accentHex: '#ffd18e',
        softTextClass: 'text-orange-50/95',
        metaTextClass: 'text-orange-100/75',
        borderClass: 'border-orange-200/20',
        isLightSky: false,
      };
    case 'night':
    default:
      return {
        labelAr: 'ليل أزرق غامق',
        gradientStyle:
          'linear-gradient(160deg, #040b18 0%, #09172e 42%, #112649 76%, #1a3763 100%)',
        surfaceClass: 'bg-[#071224]/55 border-white/12 backdrop-blur-md',
        accentHex: '#e7c677',
        softTextClass: 'text-slate-100/95',
        metaTextClass: 'text-slate-300/80',
        borderClass: 'border-amber-200/15',
        isLightSky: false,
      };
  }
}

export function describeWeatherCode(code: number): string {
  if (code === 0) return 'سماء صافية';
  if (code === 1 || code === 2) return 'غائم جزئياً';
  if (code === 3) return 'غائم';
  if (code === 45 || code === 48) return 'ضباب خفيف';
  if (code >= 51 && code <= 57) return 'رذاذ خفيف';
  if (code >= 61 && code <= 67) return 'ممطر';
  if (code >= 71 && code <= 77) return 'ثلوج';
  if (code >= 80 && code <= 82) return 'زخات مطر';
  if (code >= 95) return 'عاصفة رعدية';
  return 'أجواء معتدلة';
}
