/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Clock, Compass, SlidersHorizontal, Sun, Volume2 } from 'lucide-react';
import { AdhanOverlay } from './components/AdhanOverlay';
import { AdhanSettingsPanel } from './components/AdhanSettingsPanel';
import { IslamicSkyBackground } from './components/IslamicPattern';
import { OrnateWidget } from './components/OrnateWidget';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { PrayerTimesPanel } from './components/PrayerTimesPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { VoiceAlertOverlay } from './components/VoiceAlertOverlay';
import {
  CITY_PRESETS,
  CLOCK_STYLES,
  DEFAULT_SETTINGS,
  DUHA_ALERT_MESSAGE,
  PRE_DHUHR_ALERT_MESSAGE,
} from './data/presets';
import {
  ActiveAdhanSession,
  ActiveVoiceAlert,
  ActiveTab,
  AppSettings,
  MainPrayerId,
  PrayerId,
  SpecialAlertId,
  WeatherInfo,
  WidgetSize,
} from './types';
import { getFormattedDates } from './utils/hijriDate';
import {
  MediaSlotKey,
  deleteAdhanMediaBlob,
  loadAdhanMediaBlob,
  saveAdhanMediaBlob,
} from './utils/mediaStorage';
import {
  computePrayerTimes,
  describeWeatherCode,
  formatMinutesToTime,
  formatNumber,
  getSkyTheme,
} from './utils/prayerTimes';

const STORAGE_KEY = 'mawaqeeti_settings_v1';
const WEATHER_CACHE_KEY = 'mawaqeeti_weather_cache_v1';

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      offsets: {
        ...DEFAULT_SETTINGS.offsets,
        ...(parsed.offsets || {}),
      },
      prayerAdhanEnabled: {
        ...DEFAULT_SETTINGS.prayerAdhanEnabled,
        ...(parsed.prayerAdhanEnabled || {}),
      },
      regularAdhan: {
        ...DEFAULT_SETTINGS.regularAdhan,
        ...(parsed.regularAdhan || {}),
      },
      fajrAdhan: {
        ...DEFAULT_SETTINGS.fajrAdhan,
        ...(parsed.fajrAdhan || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const PRAYER_NAMES_AR: Record<MainPrayerId, string> = {
  fajr: 'أذان الفجر',
  duha: 'صلاة الضحى',
  dhuhr: 'أذان الظهر',
  asr: 'أذان العصر',
  maghrib: 'أذان المغرب',
  isha: 'أذان العشاء',
};

const TABS: { id: ActiveTab; labelAr: string; icon: React.ReactNode }[] = [
  { id: 'widget', labelAr: 'الويدجيت', icon: <Compass className="h-5 w-5" /> },
  { id: 'times', labelAr: 'المواقيت', icon: <Clock className="h-5 w-5" /> },
  { id: 'adhan', labelAr: 'الأذان', icon: <Volume2 className="h-5 w-5" /> },
  { id: 'settings', labelAr: 'الإعدادات', icon: <SlidersHorizontal className="h-5 w-5" /> },
];

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);
  const [activeTab, setActiveTab] = useState<ActiveTab>('widget');
  const [now, setNow] = useState<Date>(() => new Date());
  const [weather, setWeather] = useState<WeatherInfo | null>(() => {
    try {
      const cached = localStorage.getItem(WEATHER_CACHE_KEY);
      return cached ? (JSON.parse(cached) as WeatherInfo) : null;
    } catch {
      return null;
    }
  });

  const [activeAdhan, setActiveAdhan] = useState<ActiveAdhanSession | null>(null);
  const [activeVoiceAlert, setActiveVoiceAlert] = useState<ActiveVoiceAlert | null>(null);

  const [regularObjectUrl, setRegularObjectUrl] = useState<string | null>(null);
  const [fajrObjectUrl, setFajrObjectUrl] = useState<string | null>(null);
  const triggeredEventsRef = useRef<Set<string>>(new Set());

  // Persist settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings]);

  // Load any previously uploaded media blobs from IndexedDB
  useEffect(() => {
    let regUrl: string | null = null;
    let fjUrl: string | null = null;

    loadAdhanMediaBlob('regular').then((res) => {
      if (res) {
        regUrl = URL.createObjectURL(res.blob);
        setRegularObjectUrl(regUrl);
      }
    });
    loadAdhanMediaBlob('fajr').then((res) => {
      if (res) {
        fjUrl = URL.createObjectURL(res.blob);
        setFajrObjectUrl(fjUrl);
      }
    });

    return () => {
      if (regUrl) URL.revokeObjectURL(regUrl);
      if (fjUrl) URL.revokeObjectURL(fjUrl);
    };
  }, []);

  // 1-second live clock
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const selectedCity = useMemo(() => {
    return CITY_PRESETS.find((c) => c.id === settings.cityId) || CITY_PRESETS[0];
  }, [settings.cityId]);

  const activeLat = settings.customLat ?? selectedCity.lat;
  const activeLng = settings.customLng ?? selectedCity.lng;
  const activeCityName =
    settings.customLat !== null ? settings.customCityName || 'موقعي الحالي' : selectedCity.nameAr;

  const tzOffsetHours = useMemo(() => {
    if (settings.customLat !== null || selectedCity.useLocalTz) {
      return -now.getTimezoneOffset() / 60;
    }
    return selectedCity.timezoneOffsetHours;
  }, [settings.customLat, selectedCity, now]);

  // Fetch live weather from Open-Meteo
  useEffect(() => {
    let aborted = false;
    const fetchWeather = async () => {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${activeLat.toFixed(4)}&longitude=${activeLng.toFixed(4)}&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=auto`;
        const res = await fetch(url);
        if (!res.ok) return;
        const data = (await res.json()) as {
          current?: {
            temperature_2m?: number;
            relative_humidity_2m?: number;
            weather_code?: number;
            is_day?: number;
          };
        };
        if (aborted || !data.current || typeof data.current.temperature_2m !== 'number') return;
        const code = data.current.weather_code ?? 0;
        const nextWeather: WeatherInfo = {
          tempC: data.current.temperature_2m,
          weatherCode: code,
          conditionAr: describeWeatherCode(code),
          isDay: (data.current.is_day ?? 1) === 1,
          humidity: data.current.relative_humidity_2m,
          updatedAt: Date.now(),
        };
        setWeather(nextWeather);
        try {
          localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(nextWeather));
        } catch {
          // Ignore cache error
        }
      } catch {
        // Offline or network error — keep last cached weather quietly
      }
    };

    fetchWeather();
    const interval = window.setInterval(fetchWeather, 25 * 60 * 1000);
    return () => {
      aborted = true;
      window.clearInterval(interval);
    };
  }, [activeLat, activeLng]);

  const computed = useMemo(
    () => computePrayerTimes(now, activeLat, activeLng, tzOffsetHours, settings),
    [now, activeLat, activeLng, tzOffsetHours, settings]
  );

  const dates = useMemo(
    () => getFormattedDates(now, settings.hijriOffsetDays, settings.useArabicIndicDigits),
    [now, settings.hijriOffsetDays, settings.useArabicIndicDigits]
  );

  const effectiveSkyPhase =
    settings.skyPreview === 'auto' ? computed.currentSkyPhase : settings.skyPreview;
  const skyTheme = getSkyTheme(effectiveSkyPhase);

  // Automatic Prayer Adhan + Duha + Pre-Dhuhr reminder scheduler
  useEffect(() => {
    const todayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    const currentMin = now.getHours() * 60 + now.getMinutes();

    const triggerOnce = (key: string, fn: () => void) => {
      const fullKey = `${todayKey}:${key}`;
      if (triggeredEventsRef.current.has(fullKey)) return;
      triggeredEventsRef.current.add(fullKey);
      fn();
    };

    // Only fire on the first few seconds of the matching minute
    if (now.getSeconds() > 5) return;

    // 1. Check obligatory Adhans
    const obligatoryIds: MainPrayerId[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    for (const id of obligatoryIds) {
      const targetMin = ((Math.round(computed.map[id]) % 1440) + 1440) % 1440;
      if (currentMin === targetMin && settings.prayerAdhanEnabled[id] && settings.autoOpenAdhan) {
        triggerOnce(id, () => {
          setActiveVoiceAlert(null);
          setActiveAdhan({
            prayerId: id,
            titleAr: PRAYER_NAMES_AR[id],
            subtitleAr: `حان الآن موعد ${PRAYER_NAMES_AR[id]} بتوقيت ${activeCityName}`,
            isFajr: id === 'fajr',
            isTest: false,
            mode: settings.adhanMode,
          });
        });
        return;
      }
    }

    // 2. Check Duha alert (default 20 min after Sunrise, adjustable)
    const duhaMin = ((Math.round(computed.map.duha) % 1440) + 1440) % 1440;
    if (currentMin === duhaMin && settings.duhaAlertEnabled) {
      triggerOnce('duha', () => {
        if (activeAdhan) return;
        setActiveVoiceAlert({
          id: 'duha',
          titleAr: 'تنبيه صلاة الضحى',
          messageAr: DUHA_ALERT_MESSAGE,
          timeFormatted: formatMinutesToTime(
            computed.map.duha,
            settings.use24Hour,
            settings.useArabicIndicDigits
          ),
          isTest: false,
        });
      });
      return;
    }

    // 3. Check Pre-Dhuhr reminder (1 hour before Dhuhr)
    const preDhuhrMin = ((Math.round(computed.preDhuhrMinutes) % 1440) + 1440) % 1440;
    if (currentMin === preDhuhrMin && settings.preDhuhrAlertEnabled) {
      triggerOnce('pre_dhuhr', () => {
        if (activeAdhan) return;
        setActiveVoiceAlert({
          id: 'pre_dhuhr',
          titleAr: 'تنبيه قبل صلاة الظهر بساعة',
          messageAr: PRE_DHUHR_ALERT_MESSAGE,
          timeFormatted: formatMinutesToTime(
            computed.preDhuhrMinutes,
            settings.use24Hour,
            settings.useArabicIndicDigits
          ),
          isTest: false,
        });
      });
    }
  }, [now, computed, settings, activeCityName, activeAdhan]);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleCycleWidgetSize = useCallback(() => {
    setSettings((prev) => {
      const order: WidgetSize[] = ['compact', 'medium', 'large'];
      const next = order[(order.indexOf(prev.widgetSize) + 1) % order.length];
      return { ...prev, widgetSize: next };
    });
  }, []);

  const handleUpdateOffset = useCallback((id: PrayerId, nextOffset: number) => {
    setSettings((prev) => ({
      ...prev,
      offsets: {
        ...prev.offsets,
        [id]: nextOffset,
      },
    }));
  }, []);

  const handleTogglePrayerAdhan = useCallback((id: MainPrayerId) => {
    setSettings((prev) => ({
      ...prev,
      prayerAdhanEnabled: {
        ...prev.prayerAdhanEnabled,
        [id]: !prev.prayerAdhanEnabled[id],
      },
    }));
  }, []);

  const handleTestAdhan = useCallback(
    (prayerId: MainPrayerId) => {
      setActiveVoiceAlert(null);
      setActiveAdhan({
        prayerId,
        titleAr: PRAYER_NAMES_AR[prayerId],
        subtitleAr: `بتوقيت ${activeCityName}`,
        isFajr: prayerId === 'fajr',
        isTest: true,
        mode: settings.adhanMode,
      });
    },
    [activeCityName, settings.adhanMode]
  );

  const handleTestVoiceAlert = useCallback(
    (id: SpecialAlertId) => {
      setActiveAdhan(null);
      if (id === 'duha') {
        setActiveVoiceAlert({
          id: 'duha',
          titleAr: 'تنبيه صلاة الضحى',
          messageAr: DUHA_ALERT_MESSAGE,
          timeFormatted: formatMinutesToTime(
            computed.map.duha,
            settings.use24Hour,
            settings.useArabicIndicDigits
          ),
          isTest: true,
        });
      } else {
        setActiveVoiceAlert({
          id: 'pre_dhuhr',
          titleAr: 'تنبيه قبل صلاة الظهر بساعة',
          messageAr: PRE_DHUHR_ALERT_MESSAGE,
          timeFormatted: formatMinutesToTime(
            computed.preDhuhrMinutes,
            settings.use24Hour,
            settings.useArabicIndicDigits
          ),
          isTest: true,
        });
      }
    },
    [computed.map.duha, computed.preDhuhrMinutes, settings.use24Hour, settings.useArabicIndicDigits]
  );

  const handleUploadMedia = useCallback(async (slot: MediaSlotKey, file: File) => {
    const saved = await saveAdhanMediaBlob(slot, file);
    const objectUrl = URL.createObjectURL(file);
    if (slot === 'fajr') {
      setFajrObjectUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return objectUrl;
      });
      setSettings((prev) => ({
        ...prev,
        fajrAdhan: { type: 'upload', url: '', fileName: saved.fileName, mimeType: saved.mimeType },
      }));
    } else {
      setRegularObjectUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return objectUrl;
      });
      setSettings((prev) => ({
        ...prev,
        regularAdhan: { type: 'upload', url: '', fileName: saved.fileName, mimeType: saved.mimeType },
      }));
    }
  }, []);

  const handleSaveMediaUrl = useCallback((slot: MediaSlotKey, url: string) => {
    const field = slot === 'fajr' ? 'fajrAdhan' : 'regularAdhan';
    setSettings((prev) => ({
      ...prev,
      [field]: { type: 'url', url, fileName: '', mimeType: '' },
    }));
  }, []);

  const handleClearMedia = useCallback(async (slot: MediaSlotKey) => {
    await deleteAdhanMediaBlob(slot);
    if (slot === 'fajr') {
      setFajrObjectUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setSettings((prev) => ({
        ...prev,
        fajrAdhan: { type: 'default', url: '', fileName: '', mimeType: '' },
      }));
    } else {
      setRegularObjectUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setSettings((prev) => ({
        ...prev,
        regularAdhan: { type: 'default', url: '', fileName: '', mimeType: '' },
      }));
    }
  }, []);

  const handleUseGeolocation = useCallback((): Promise<string> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve('المتصفح لا يدعم تحديد الموقع الجغرافي.');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setSettings((prev) => ({
            ...prev,
            customLat: pos.coords.latitude,
            customLng: pos.coords.longitude,
            customCityName: 'موقعي الحالي',
          }));
          resolve('تم تحديث المواقيت حسب موقعك الحالي بنجاح.');
        },
        () => {
          resolve('تعذّر الوصول للموقع. يمكنك اختيار أقرب مدينة من القائمة.');
        },
        { timeout: 10000 }
      );
    });
  }, []);

  const handleResetDefaults = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const activeSource = activeAdhan?.isFajr ? settings.fajrAdhan : settings.regularAdhan;
  const activeObjectUrl = activeAdhan?.isFajr ? fajrObjectUrl : regularObjectUrl;

  const duhaEntry = computed.entries.find((e) => e.id === 'duha');
  const preDhuhrFormatted = formatMinutesToTime(
    computed.preDhuhrMinutes,
    settings.use24Hour,
    settings.useArabicIndicDigits
  );

  return (
    <div
      className="relative min-h-screen w-full text-white transition-all duration-1000"
      style={{ background: skyTheme.gradientStyle }}
    >
      <IslamicSkyBackground skyPhase={effectiveSkyPhase} />
      <OfflineIndicator />

      {/* 3-Zone Top Bar (Desktop) / Compact Mobile Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/12 bg-black/20 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6">
          {/* Zone 1: Brand wordmark only */}
          <button
            type="button"
            onClick={() => setActiveTab('widget')}
            className="font-display whitespace-nowrap shrink-0 text-2xl font-bold tracking-wide text-white"
          >
            مواقيتي
          </button>

          {/* Zone 2: Primary nav links on desktop */}
          <nav className="hidden items-center gap-6 md:flex">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-amber-300 text-white'
                    : 'border-transparent text-white/70 hover:text-white'
                }`}
              >
                {tab.labelAr}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action (PWA install when available, otherwise quick Adhan test) */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => handleTestAdhan('dhuhr')}
              aria-label="تجربة الأذان"
              className="inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:px-3.5 sm:text-sm"
            >
              <Volume2 className="h-4 w-4 text-amber-200" />
              <span className="hidden sm:inline">تجربة الأذان</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 md:pb-14">
        {activeTab === 'widget' && (
          <div className="animate-calm-in space-y-6">
            <OrnateWidget
              now={now}
              settings={settings}
              cityName={activeCityName}
              dates={dates}
              entries={computed.entries}
              nextEntry={computed.nextEntry}
              secondsToNext={computed.secondsToNext}
              dayProgress={computed.dayProgress}
              skyPhase={effectiveSkyPhase}
              weather={weather}
              onCycleSize={handleCycleWidgetSize}
              onSelectSize={(size) => updateSettings({ widgetSize: size })}
            />

            {/* Quick clock style selector strip */}
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2">
              {CLOCK_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => updateSettings({ clockStyle: style.id })}
                  className={`min-h-[38px] whitespace-nowrap rounded-xl px-3.5 text-xs font-medium transition-colors ${
                    settings.clockStyle === style.id
                      ? 'bg-amber-300 font-bold text-slate-950'
                      : 'border border-white/15 bg-black/20 text-white/80 hover:bg-black/35 hover:text-white'
                  }`}
                >
                  {style.labelAr}
                </button>
              ))}
            </div>

            {/* Quiet Duha & Pre-Dhuhr alert strip on home view */}
            <div className="mx-auto grid max-w-4xl gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/22 px-4 py-3.5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Sun className="h-5 w-5 shrink-0 text-amber-200" />
                  <div>
                    <p className="text-sm font-bold text-white">صلاة الضحى</p>
                    <p className="text-xs text-white/75 tabular-nums">
                      {duhaEntry?.formatted} · بعد الشروق بـ{' '}
                      {formatNumber(settings.offsets.duha, settings.useArabicIndicDigits)} د
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleTestVoiceAlert('duha')}
                  className="min-h-[38px] whitespace-nowrap rounded-xl bg-white/12 px-3 text-xs font-semibold text-white hover:bg-white/20"
                >
                  تجربة
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/22 px-4 py-3.5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 shrink-0 text-amber-200" />
                  <div>
                    <p className="text-sm font-bold text-white">تنبيه قبل الظهر بساعة</p>
                    <p className="text-xs text-white/75 tabular-nums">
                      {preDhuhrFormatted} · {settings.preDhuhrAlertEnabled ? 'مفعّل' : 'متوقف'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleTestVoiceAlert('pre_dhuhr')}
                  className="min-h-[38px] whitespace-nowrap rounded-xl bg-white/12 px-3 text-xs font-semibold text-white hover:bg-white/20"
                >
                  تجربة
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'times' && (
          <div className="animate-calm-in">
            <PrayerTimesPanel
              entries={computed.entries}
              preDhuhrMinutes={computed.preDhuhrMinutes}
              settings={settings}
              onUpdateOffset={handleUpdateOffset}
              onTogglePrayerAdhan={handleTogglePrayerAdhan}
              onToggleDuhaAlert={() => updateSettings({ duhaAlertEnabled: !settings.duhaAlertEnabled })}
              onTogglePreDhuhrAlert={() =>
                updateSettings({ preDhuhrAlertEnabled: !settings.preDhuhrAlertEnabled })
              }
              onTestVoiceAlert={handleTestVoiceAlert}
              onTestAdhan={handleTestAdhan}
            />
          </div>
        )}

        {activeTab === 'adhan' && (
          <div className="animate-calm-in">
            <AdhanSettingsPanel
              settings={settings}
              onUpdateSettings={updateSettings}
              onUploadMedia={handleUploadMedia}
              onSaveMediaUrl={handleSaveMediaUrl}
              onClearMedia={handleClearMedia}
              onTestAdhan={handleTestAdhan}
              onTestVoiceAlert={handleTestVoiceAlert}
            />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="animate-calm-in">
            <SettingsPanel
              settings={settings}
              onUpdateSettings={updateSettings}
              onResetDefaults={handleResetDefaults}
              onUseGeolocation={handleUseGeolocation}
            />
          </div>
        )}
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="التنقل الرئيسي"
        className="pb-safe fixed right-0 bottom-0 left-0 z-30 border-t border-white/12 bg-slate-950/75 backdrop-blur-md md:hidden"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-amber-300' : 'text-white/65'
                }`}
              >
                {tab.icon}
                <span>{tab.labelAr}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Overlays */}
      <AdhanOverlay
        session={activeAdhan}
        sourceConfig={activeSource}
        resolvedObjectUrl={activeObjectUrl}
        volume={settings.volume}
        keepScreenAwake={settings.keepScreenAwake}
        autoClose={settings.autoCloseAdhan}
        onClose={() => setActiveAdhan(null)}
      />
      <VoiceAlertOverlay
        alert={activeVoiceAlert}
        volume={settings.volume}
        onClose={() => setActiveVoiceAlert(null)}
      />
    </div>
  );
}
