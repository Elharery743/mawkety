export type PrayerId = 'fajr' | 'sunrise' | 'duha' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type MainPrayerId = Exclude<PrayerId, 'sunrise'>;

export type CalculationMethodId =
  | 'egypt'
  | 'umm_al_qura'
  | 'mwl'
  | 'karachi'
  | 'isna'
  | 'dubai'
  | 'kuwait';

export type ClockStyleId =
  | 'analog_andalusian'
  | 'analog_modern'
  | 'analog_gilded'
  | 'digital_clean'
  | 'digital_ornate'
  | 'digital_timeline';

export type WidgetSize = 'compact' | 'medium' | 'large';

export type SkyPhase = 'dawn' | 'day' | 'sunset' | 'night';

export type SkyPreviewMode = 'auto' | SkyPhase;

export type AdhanMode = 'audio' | 'video';

export type ActiveTab = 'widget' | 'times' | 'adhan' | 'settings';

export type SpecialAlertId = 'duha' | 'pre_dhuhr';

export interface CityPreset {
  id: string;
  nameAr: string;
  countryAr: string;
  lat: number;
  lng: number;
  timezoneOffsetHours: number; // Standard reference offset; local browser Intl used when matching
  useLocalTz?: boolean;
  defaultMethod: CalculationMethodId;
}

export interface PrayerOffsets {
  fajr: number;
  sunrise: number;
  duha: number; // Offset in minutes AFTER sunrise (default 20 = ثلث ساعة)
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export interface PrayerEnabledMap {
  fajr: boolean;
  duha: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
}

export interface AdhanSourceConfig {
  type: 'default' | 'url' | 'upload';
  url: string;
  fileName: string;
  mimeType: string;
}

export interface AppSettings {
  cityId: string;
  customLat: number | null;
  customLng: number | null;
  customCityName: string;
  calculationMethod: CalculationMethodId;
  asrSchool: 'standard' | 'hanafi';
  hijriOffsetDays: number;
  clockStyle: ClockStyleId;
  widgetSize: WidgetSize;
  skyPreview: SkyPreviewMode;
  use24Hour: boolean;
  useArabicIndicDigits: boolean;
  offsets: PrayerOffsets;
  prayerAdhanEnabled: PrayerEnabledMap;
  adhanMode: AdhanMode;
  autoOpenAdhan: boolean;
  keepScreenAwake: boolean;
  autoCloseAdhan: boolean;
  duhaAlertEnabled: boolean;
  preDhuhrAlertEnabled: boolean;
  volume: number;
  regularAdhan: AdhanSourceConfig;
  fajrAdhan: AdhanSourceConfig;
}

export interface PrayerTimeEntry {
  id: PrayerId;
  nameAr: string;
  subtitleAr: string;
  minutes: number; // Minutes from local midnight (can exceed 0..1439 edge-safely)
  formatted: string;
  isObligatory: boolean;
  isPassed: boolean;
  isNext: boolean;
}

export interface WeatherInfo {
  tempC: number;
  weatherCode: number;
  conditionAr: string;
  isDay: boolean;
  humidity?: number;
  updatedAt: number;
}

export interface ActiveAdhanSession {
  prayerId: MainPrayerId;
  titleAr: string;
  subtitleAr: string;
  isFajr: boolean;
  isTest: boolean;
  mode: AdhanMode;
}

export interface ActiveVoiceAlert {
  id: SpecialAlertId;
  titleAr: string;
  messageAr: string;
  timeFormatted: string;
  isTest: boolean;
}

export interface ReciterLinkSet {
  id: string;
  nameAr: string;
  roleAr: string;
  regularAudioUrl: string;
  regularVideoUrl: string;
  fajrAudioUrl: string;
  fajrVideoUrl: string;
}
