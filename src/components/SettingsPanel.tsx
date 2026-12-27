import React, { useState } from 'react';
import { Clock, LocateFixed, RotateCcw } from 'lucide-react';
import { CALCULATION_METHODS, CITY_PRESETS, CLOCK_STYLES } from '../data/presets';
import { AppSettings, CalculationMethodId, SkyPreviewMode } from '../types';
import { formatNumber } from '../utils/prayerTimes';

interface SettingsPanelProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onResetDefaults: () => void;
  onUseGeolocation: () => Promise<string>;
}

const SKY_OPTIONS: { id: SkyPreviewMode; labelAr: string }[] = [
  { id: 'auto', labelAr: 'تلقائي حسب الوقت' },
  { id: 'dawn', labelAr: 'فجر برتقالي' },
  { id: 'day', labelAr: 'نهار أزرق' },
  { id: 'sunset', labelAr: 'غروب دافئ' },
  { id: 'night', labelAr: 'ليل أزرق غامق' },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdateSettings,
  onResetDefaults,
  onUseGeolocation,
}) => {
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [loadingGeo, setLoadingGeo] = useState(false);

  const handleGeoClick = async () => {
    setLoadingGeo(true);
    setGeoStatus(null);
    const msg = await onUseGeolocation();
    setGeoStatus(msg);
    setLoadingGeo(false);
  };

  return (
    <div className="space-y-6">
      {/* Clock Style & Sky Progression */}
      <section className="rounded-[24px] border border-white/15 bg-black/25 p-5 backdrop-blur-md sm:p-6">
        <div className="flex items-center gap-2.5">
          <Clock className="h-5 w-5 text-amber-200" />
          <h2 className="font-display text-2xl font-bold text-white">شكل الساعة وألوان السماء</h2>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {CLOCK_STYLES.map((style) => {
            const active = settings.clockStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onUpdateSettings({ clockStyle: style.id })}
                className={`flex min-h-[52px] items-center justify-between rounded-2xl border px-4 py-3 text-start text-sm font-medium transition-colors ${
                  active
                    ? 'border-amber-200/70 bg-amber-300/20 text-white'
                    : 'border-white/12 bg-white/[0.05] text-white/80 hover:bg-white/12'
                }`}
              >
                <span>{style.labelAr}</span>
                <span className="text-xs text-white/60">
                  {style.group === 'analog' ? 'عقارب' : 'رقمية'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <p className="text-sm font-medium text-white/85">تدرج السماء حسب مسار اليوم:</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SKY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({ skyPreview: opt.id })}
                className={`min-h-[40px] whitespace-nowrap rounded-xl px-3.5 text-xs font-medium transition-colors ${
                  settings.skyPreview === opt.id
                    ? 'bg-amber-300 text-slate-950 font-bold'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {opt.labelAr}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Location & Calculation Method */}
      <section className="rounded-[24px] border border-white/15 bg-black/25 p-5 backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-white">الموقع وطريقة الحساب</h2>
          <button
            type="button"
            onClick={handleGeoClick}
            disabled={loadingGeo}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl bg-white/12 px-4 text-xs font-semibold text-white hover:bg-white/20 disabled:opacity-60"
          >
            <LocateFixed className="h-4 w-4 text-amber-200" />
            <span>{loadingGeo ? 'جارٍ تحديد الموقع...' : 'تحديد موقعي تلقائياً'}</span>
          </button>
        </div>

        {geoStatus && <p className="mt-2 text-xs text-amber-200">{geoStatus}</p>}

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="city-select" className="block text-sm font-medium text-white/85">
              المدينة
            </label>
            <select
              id="city-select"
              value={settings.customLat !== null ? '__custom__' : settings.cityId}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '__custom__') return;
                const city = CITY_PRESETS.find((c) => c.id === val);
                if (city) {
                  onUpdateSettings({
                    cityId: city.id,
                    customLat: null,
                    customLng: null,
                    customCityName: '',
                    calculationMethod: city.defaultMethod,
                  });
                }
              }}
              className="mt-2 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0f223d] px-3.5 text-sm text-white focus:border-amber-300 focus:outline-none"
            >
              {settings.customLat !== null && (
                <option value="__custom__">{settings.customCityName || 'موقعي الحالي (GPS)'}</option>
              )}
              {CITY_PRESETS.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.nameAr} — {city.countryAr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="method-select" className="block text-sm font-medium text-white/85">
              طريقة حساب المواقيت
            </label>
            <select
              id="method-select"
              value={settings.calculationMethod}
              onChange={(e) =>
                onUpdateSettings({ calculationMethod: e.target.value as CalculationMethodId })
              }
              className="mt-2 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0f223d] px-3.5 text-sm text-white focus:border-amber-300 focus:outline-none"
            >
              {Object.entries(CALCULATION_METHODS).map(([id, m]) => (
                <option key={id} value={id}>
                  {m.nameAr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Display toggles */}
        <div className="mt-5 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center justify-between rounded-xl bg-white/[0.06] px-3.5 py-2.5">
            <span className="text-xs font-medium text-white">نظام ٢٤ ساعة</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.use24Hour}
              onClick={() => onUpdateSettings({ use24Hour: !settings.use24Hour })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.use24Hour ? 'bg-amber-300' : 'bg-white/20'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-slate-950 transition-transform ${
                  settings.use24Hour ? '-translate-x-6' : '-translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-white/[0.06] px-3.5 py-2.5">
            <span className="text-xs font-medium text-white">أرقام عربية (١٢٣)</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.useArabicIndicDigits}
              onClick={() =>
                onUpdateSettings({ useArabicIndicDigits: !settings.useArabicIndicDigits })
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.useArabicIndicDigits ? 'bg-amber-300' : 'bg-white/20'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-slate-950 transition-transform ${
                  settings.useArabicIndicDigits ? '-translate-x-6' : '-translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-white/[0.06] px-3.5 py-2.5">
            <span className="text-xs font-medium text-white">مذهب العصر</span>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  asrSchool: settings.asrSchool === 'standard' ? 'hanafi' : 'standard',
                })
              }
              className="text-xs font-bold text-amber-200 hover:underline"
            >
              {settings.asrSchool === 'standard' ? 'الجمهور' : 'حنفي'}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-white/[0.06] px-3.5 py-2.5">
            <span className="text-xs font-medium text-white">تعديل الهجري</span>
            <div className="flex items-center gap-2 tabular-nums">
              <button
                type="button"
                aria-label="إنقاص يوم هجري"
                onClick={() =>
                  onUpdateSettings({ hijriOffsetDays: Math.max(-2, settings.hijriOffsetDays - 1) })
                }
                className="h-6 w-6 rounded bg-white/15 text-xs font-bold text-white hover:bg-white/25"
              >
                -
              </button>
              <span className="w-6 text-center text-xs font-bold text-amber-200">
                {settings.hijriOffsetDays > 0 ? '+' : ''}
                {formatNumber(settings.hijriOffsetDays, settings.useArabicIndicDigits)}
              </span>
              <button
                type="button"
                aria-label="زيادة يوم هجري"
                onClick={() =>
                  onUpdateSettings({ hijriOffsetDays: Math.min(2, settings.hijriOffsetDays + 1) })
                }
                className="h-6 w-6 rounded bg-white/15 text-xs font-bold text-white hover:bg-white/25"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-medium text-white/80 hover:bg-white/15 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>استعادة الإعدادات الافتراضية</span>
          </button>
        </div>
      </section>
    </div>
  );
};
