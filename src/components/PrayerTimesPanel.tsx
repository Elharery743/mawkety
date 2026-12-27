import React from 'react';
import { Bell, BellOff, Minus, Play, Plus, Sun, Volume2 } from 'lucide-react';
import { DUHA_ALERT_MESSAGE, PRE_DHUHR_ALERT_MESSAGE } from '../data/presets';
import { AppSettings, MainPrayerId, PrayerId, PrayerTimeEntry, SpecialAlertId } from '../types';
import { formatMinutesToTime, formatNumber } from '../utils/prayerTimes';

interface PrayerTimesPanelProps {
  entries: PrayerTimeEntry[];
  preDhuhrMinutes: number;
  settings: AppSettings;
  onUpdateOffset: (id: PrayerId, nextOffset: number) => void;
  onTogglePrayerAdhan: (id: MainPrayerId) => void;
  onToggleDuhaAlert: () => void;
  onTogglePreDhuhrAlert: () => void;
  onTestVoiceAlert: (id: SpecialAlertId) => void;
  onTestAdhan: (prayerId: MainPrayerId) => void;
}

export const PrayerTimesPanel: React.FC<PrayerTimesPanelProps> = ({
  entries,
  preDhuhrMinutes,
  settings,
  onUpdateOffset,
  onTogglePrayerAdhan,
  onToggleDuhaAlert,
  onTogglePreDhuhrAlert,
  onTestVoiceAlert,
  onTestAdhan,
}) => {
  const preDhuhrFormatted = formatMinutesToTime(
    preDhuhrMinutes,
    settings.use24Hour,
    settings.useArabicIndicDigits
  );
  const duhaEntry = entries.find((e) => e.id === 'duha');

  return (
    <div className="space-y-6">
      {/* Special Voice Alerts: Duha & Pre-Dhuhr */}
      <section className="rounded-[24px] border border-white/15 bg-black/25 p-5 backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              تنبيهات صلاة الضحى وما قبل الظهر
            </h2>
            <p className="mt-1 text-sm text-white/75">
              تنبيهات صوتية تلقائية مع مفاتيح تشغيل وإيقاف وأزرار تجربة فورية.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {/* Duha alert card */}
          <div className="flex flex-col justify-between rounded-2xl border border-amber-200/20 bg-white/[0.06] p-4 sm:p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-300/18 text-amber-200">
                    <Sun className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">تنبيه صلاة الضحى</h3>
                    <p className="mt-0.5 text-xs text-white/70 tabular-nums">
                      بعد الشروق بـ {formatNumber(settings.offsets.duha, settings.useArabicIndicDigits)} دقيقة
                      {duhaEntry ? ` · ${duhaEntry.formatted}` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.duhaAlertEnabled}
                  aria-label="تفعيل تنبيه صلاة الضحى"
                  onClick={onToggleDuhaAlert}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                    settings.duhaAlertEnabled ? 'bg-amber-300' : 'bg-white/20'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-slate-950 shadow transition-transform ${
                      settings.duhaAlertEnabled ? '-translate-x-6' : '-translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="mt-3 text-sm font-medium text-amber-100">«{DUHA_ALERT_MESSAGE}»</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <span className="text-xs text-white/70">
                {settings.duhaAlertEnabled ? 'مفعّل تلقائياً' : 'متوقف حالياً'}
              </span>
              <button
                type="button"
                onClick={() => onTestVoiceAlert('duha')}
                className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl bg-white/12 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                <Play className="h-3.5 w-3.5" />
                <span>تجربة التنبيه</span>
              </button>
            </div>
          </div>

          {/* Pre-Dhuhr alert card */}
          <div className="flex flex-col justify-between rounded-2xl border border-amber-200/20 bg-white/[0.06] p-4 sm:p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-300/18 text-amber-200">
                    <Bell className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">تنبيه قبل صلاة الظهر بساعة</h3>
                    <p className="mt-0.5 text-xs text-white/70 tabular-nums">
                      الساعة {preDhuhrFormatted} يومياً
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.preDhuhrAlertEnabled}
                  aria-label="تفعيل تنبيه قبل صلاة الظهر بساعة"
                  onClick={onTogglePreDhuhrAlert}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                    settings.preDhuhrAlertEnabled ? 'bg-amber-300' : 'bg-white/20'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-slate-950 shadow transition-transform ${
                      settings.preDhuhrAlertEnabled ? '-translate-x-6' : '-translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="mt-3 text-sm font-medium text-amber-100">«{PRE_DHUHR_ALERT_MESSAGE}»</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <span className="text-xs text-white/70">
                {settings.preDhuhrAlertEnabled ? 'مفعّل تلقائياً' : 'متوقف حالياً'}
              </span>
              <button
                type="button"
                onClick={() => onTestVoiceAlert('pre_dhuhr')}
                className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl bg-white/12 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                <Play className="h-3.5 w-3.5" />
                <span>تجربة التنبيه</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full prayer times list with minute offset adjustment */}
      <section className="rounded-[24px] border border-white/15 bg-black/25 p-5 backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">مواقيت اليوم وتعديل الدقائق</h2>
            <p className="mt-1 text-sm text-white/75">
              يمكنك تقديم أو تأخير كل صلاة بالدقائق، وتعديل مدة صلاة الضحى بعد الشروق (الافتراضي ٢٠ دقيقة).
            </p>
          </div>
        </div>

        <div className="mt-5 divide-y divide-white/10">
          {entries.map((entry) => {
            const offsetVal = settings.offsets[entry.id];
            const isDuha = entry.id === 'duha';
            const canToggleAdhan = entry.id !== 'sunrise' && entry.id !== 'duha';
            const adhanEnabled = canToggleAdhan
              ? settings.prayerAdhanEnabled[entry.id as MainPrayerId]
              : isDuha
                ? settings.duhaAlertEnabled
                : false;

            return (
              <div
                key={entry.id}
                className={`flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between ${
                  entry.isNext ? 'rounded-2xl bg-white/[0.08] px-3 -mx-3' : ''
                }`}
              >
                <div className="flex items-center justify-between sm:justify-start sm:gap-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-white sm:text-lg">
                        {entry.nameAr}
                      </span>
                      {entry.isNext && (
                        <span className="text-xs font-medium text-amber-200">· القادم</span>
                      )}
                    </div>
                    <p className="text-xs text-white/65">{entry.subtitleAr}</p>
                  </div>
                  <span className="text-lg font-bold text-white tabular-nums sm:text-xl">
                    {entry.formatted}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                  {/* Minute offset stepper */}
                  <div className="flex items-center gap-1 rounded-xl bg-black/25 p-1">
                    <button
                      type="button"
                      aria-label={`إنقاص دقيقة من ${entry.nameAr}`}
                      onClick={() =>
                        onUpdateOffset(
                          entry.id,
                          isDuha ? Math.max(5, offsetVal - 1) : Math.max(-60, offsetVal - 1)
                        )
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[68px] text-center text-xs font-medium text-white tabular-nums">
                      {isDuha
                        ? `+${formatNumber(offsetVal, settings.useArabicIndicDigits)} د`
                        : `${offsetVal > 0 ? '+' : ''}${formatNumber(offsetVal, settings.useArabicIndicDigits)} د`}
                    </span>
                    <button
                      type="button"
                      aria-label={`زيادة دقيقة إلى ${entry.nameAr}`}
                      onClick={() =>
                        onUpdateOffset(
                          entry.id,
                          isDuha ? Math.min(90, offsetVal + 1) : Math.min(60, offsetVal + 1)
                        )
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Sound toggle & test */}
                  {canToggleAdhan && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onTogglePrayerAdhan(entry.id as MainPrayerId)}
                        title={adhanEnabled ? 'إيقاف الأذان' : 'تشغيل الأذان'}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-colors ${
                          adhanEnabled
                            ? 'bg-amber-300/20 text-amber-100 hover:bg-amber-300/30'
                            : 'bg-white/8 text-white/55 hover:bg-white/15'
                        }`}
                      >
                        {adhanEnabled ? <Volume2 className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                        <span className="hidden md:inline">{adhanEnabled ? 'الأذان يعمل' : 'صامت'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onTestAdhan(entry.id as MainPrayerId)}
                        aria-label={`تجربة أذان ${entry.nameAr}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white/85 hover:bg-white/20"
                      >
                        <Play className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {isDuha && (
                    <button
                      type="button"
                      onClick={() => onTestVoiceAlert('duha')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-300/20 px-3 text-xs font-medium text-amber-100 hover:bg-amber-300/30"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>تجربة</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
