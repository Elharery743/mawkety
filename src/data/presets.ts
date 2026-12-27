import { AppSettings, CalculationMethodId, CityPreset, ClockStyleId, ReciterLinkSet } from '../types';

export const DUHA_ALERT_MESSAGE = 'حان الآن صلاة الضحى';
export const PRE_DHUHR_ALERT_MESSAGE = 'باقي ساعة وتنتهي صلاة الظهر';

export const CALCULATION_METHODS: Record<
  CalculationMethodId,
  { nameAr: string; fajrAngle: number; ishaAngle?: number; ishaMinutes?: number }
> = {
  egypt: { nameAr: 'الهيئة المصرية العامة للمساحة', fajrAngle: 19.5, ishaAngle: 17.5 },
  umm_al_qura: { nameAr: 'أم القرى — مكة المكرمة', fajrAngle: 18.5, ishaMinutes: 90 },
  mwl: { nameAr: 'رابطة العالم الإسلامي', fajrAngle: 18, ishaAngle: 17 },
  dubai: { nameAr: 'دبي — الإمارات', fajrAngle: 18.2, ishaAngle: 18.2 },
  kuwait: { nameAr: 'الكويت', fajrAngle: 18, ishaAngle: 17.5 },
  karachi: { nameAr: 'جامعة العلوم الإسلامية — كراتشي', fajrAngle: 18, ishaAngle: 18 },
  isna: { nameAr: 'أمريكا الشمالية (ISNA)', fajrAngle: 15, ishaAngle: 15 },
};

export const CITY_PRESETS: CityPreset[] = [
  { id: 'cairo', nameAr: 'القاهرة', countryAr: 'مصر', lat: 30.0444, lng: 31.2357, timezoneOffsetHours: 2, defaultMethod: 'egypt' },
  { id: 'alexandria', nameAr: 'الإسكندرية', countryAr: 'مصر', lat: 31.2001, lng: 29.9187, timezoneOffsetHours: 2, defaultMethod: 'egypt' },
  { id: 'makkah', nameAr: 'مكة المكرمة', countryAr: 'السعودية', lat: 21.3891, lng: 39.8579, timezoneOffsetHours: 3, defaultMethod: 'umm_al_qura' },
  { id: 'madinah', nameAr: 'المدينة المنورة', countryAr: 'السعودية', lat: 24.5247, lng: 39.5692, timezoneOffsetHours: 3, defaultMethod: 'umm_al_qura' },
  { id: 'riyadh', nameAr: 'الرياض', countryAr: 'السعودية', lat: 24.7136, lng: 46.6753, timezoneOffsetHours: 3, defaultMethod: 'umm_al_qura' },
  { id: 'jeddah', nameAr: 'جدة', countryAr: 'السعودية', lat: 21.4858, lng: 39.1925, timezoneOffsetHours: 3, defaultMethod: 'umm_al_qura' },
  { id: 'dubai', nameAr: 'دبي', countryAr: 'الإمارات', lat: 25.2048, lng: 55.2708, timezoneOffsetHours: 4, defaultMethod: 'dubai' },
  { id: 'doha', nameAr: 'الدوحة', countryAr: 'قطر', lat: 25.2854, lng: 51.531, timezoneOffsetHours: 3, defaultMethod: 'umm_al_qura' },
  { id: 'kuwait', nameAr: 'الكويت', countryAr: 'الكويت', lat: 29.3759, lng: 47.9774, timezoneOffsetHours: 3, defaultMethod: 'kuwait' },
  { id: 'amman', nameAr: 'عمّان', countryAr: 'الأردن', lat: 31.9454, lng: 35.9284, timezoneOffsetHours: 3, defaultMethod: 'mwl' },
  { id: 'jerusalem', nameAr: 'القدس', countryAr: 'فلسطين', lat: 31.7683, lng: 35.2137, timezoneOffsetHours: 2, defaultMethod: 'mwl' },
  { id: 'beirut', nameAr: 'بيروت', countryAr: 'لبنان', lat: 33.8938, lng: 35.5018, timezoneOffsetHours: 2, defaultMethod: 'mwl' },
  { id: 'baghdad', nameAr: 'بغداد', countryAr: 'العراق', lat: 33.3152, lng: 44.3661, timezoneOffsetHours: 3, defaultMethod: 'mwl' },
  { id: 'khartoum', nameAr: 'الخرطوم', countryAr: 'السودان', lat: 15.5007, lng: 32.5599, timezoneOffsetHours: 2, defaultMethod: 'egypt' },
  { id: 'casablanca', nameAr: 'الدار البيضاء', countryAr: 'المغرب', lat: 33.5731, lng: -7.5898, timezoneOffsetHours: 1, defaultMethod: 'mwl' },
  { id: 'algiers', nameAr: 'الجزائر', countryAr: 'الجزائر', lat: 36.7538, lng: 3.0588, timezoneOffsetHours: 1, defaultMethod: 'mwl' },
  { id: 'tunis', nameAr: 'تونس', countryAr: 'تونس', lat: 36.8065, lng: 10.1815, timezoneOffsetHours: 1, defaultMethod: 'mwl' },
  { id: 'istanbul', nameAr: 'إسطنبول', countryAr: 'تركيا', lat: 41.0082, lng: 28.9784, timezoneOffsetHours: 3, defaultMethod: 'mwl' },
  { id: 'london', nameAr: 'لندن', countryAr: 'المملكة المتحدة', lat: 51.5072, lng: -0.1276, timezoneOffsetHours: 0, useLocalTz: true, defaultMethod: 'mwl' },
  { id: 'newyork', nameAr: 'نيويورك', countryAr: 'الولايات المتحدة', lat: 40.7128, lng: -74.006, timezoneOffsetHours: -5, useLocalTz: true, defaultMethod: 'isna' },
];

export const CLOCK_STYLES: { id: ClockStyleId; labelAr: string; group: 'analog' | 'digital' }[] = [
  { id: 'analog_andalusian', labelAr: 'عقارب أندلسية', group: 'analog' },
  { id: 'analog_modern', labelAr: 'عقارب عصرية', group: 'analog' },
  { id: 'analog_gilded', labelAr: 'عقارب مذهّبة', group: 'analog' },
  { id: 'digital_clean', labelAr: 'رقمية واضحة', group: 'digital' },
  { id: 'digital_ornate', labelAr: 'رقمية كلاسيكية', group: 'digital' },
  { id: 'digital_timeline', labelAr: 'رقمية بمسار اليوم', group: 'digital' },
];

export const RECITER_GOOGLE_LINKS: ReciterLinkSet[] = [
  {
    id: 'husary',
    nameAr: 'الشيخ محمود خليل الحصري',
    roleAr: 'أذان مصري وقور ومتقن',
    regularAudioUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('تحميل أذان الشيخ محمود خليل الحصري mp3 مباشر'),
    regularVideoUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('فيديو أذان الشيخ محمود خليل الحصري كامل'),
    fajrAudioUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('أذان الفجر الشيخ الحصري الصلاة خير من النوم mp3'),
    fajrVideoUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('فيديو أذان الفجر الحصري الصلاة خير من النوم'),
  },
  {
    id: 'abdulbasit',
    nameAr: 'الشيخ عبد الباسط عبد الصمد',
    roleAr: 'أذان خاشع بصوت رخيم',
    regularAudioUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('تحميل أذان الشيخ عبد الباسط عبد الصمد mp3 مباشر'),
    regularVideoUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('فيديو أذان الشيخ عبد الباسط عبد الصمد كامل'),
    fajrAudioUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('أذان الفجر عبد الباسط عبد الصمد الصلاة خير من النوم mp3'),
    fajrVideoUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('فيديو أذان الفجر عبد الباسط الصلاة خير من النوم'),
  },
  {
    id: 'naqshbandi',
    nameAr: 'الشيخ سيد النقشبندي',
    roleAr: 'أذان روحاني مميز المقام',
    regularAudioUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('تحميل أذان الشيخ سيد النقشبندي mp3 مباشر'),
    regularVideoUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('فيديو أذان الشيخ سيد النقشبندي كامل'),
    fajrAudioUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('أذان الفجر سيد النقشبندي الصلاة خير من النوم mp3'),
    fajrVideoUrl:
      'https://www.google.com/search?q=' +
      encodeURIComponent('فيديو أذان الفجر النقشبندي الصلاة خير من النوم'),
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  cityId: 'cairo',
  customLat: null,
  customLng: null,
  customCityName: '',
  calculationMethod: 'egypt',
  asrSchool: 'standard',
  hijriOffsetDays: 0,
  clockStyle: 'analog_andalusian',
  widgetSize: 'medium',
  skyPreview: 'auto',
  use24Hour: false,
  useArabicIndicDigits: true,
  offsets: {
    fajr: 0,
    sunrise: 0,
    duha: 20, // 20 minutes (ثلث ساعة) after Sunrise by default
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  },
  prayerAdhanEnabled: {
    fajr: true,
    duha: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  adhanMode: 'audio',
  autoOpenAdhan: true,
  keepScreenAwake: true,
  autoCloseAdhan: true,
  duhaAlertEnabled: true,
  preDhuhrAlertEnabled: true,
  volume: 0.9,
  regularAdhan: {
    type: 'default',
    url: '',
    fileName: '',
    mimeType: '',
  },
  fajrAdhan: {
    type: 'default',
    url: '',
    fileName: '',
    mimeType: '',
  },
};
