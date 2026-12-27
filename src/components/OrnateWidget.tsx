import React from 'react';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
} from 'lucide-react';
import {
  AppSettings,
  PrayerTimeEntry,
  SkyPhase,
  WeatherInfo,
  WidgetSize,
} from '../types';
import { FormattedDates } from '../utils/hijriDate';
import { formatCountdown, formatNumber, getSkyTheme } from '../utils/prayerTimes';
import { ClockFace } from './ClockFaces';
import { CornerArabesque } from './IslamicPattern';

interface OrnateWidgetProps {
  now: Date;
  settings: AppSettings;
  cityName: string;
  dates: FormattedDates;
  entries: PrayerTimeEntry[];
  nextEntry: PrayerTimeEntry;
  secondsToNext: number;
  dayProgress: number;
  skyPhase: SkyPhase;
  weather: WeatherInfo | null;
  onCycleSize: () => void;
  onSelectSize: (size: WidgetSize) => void;
}

const WeatherIcon: React.FC<{ code: number; isDay: boolean; className?: string }> = ({
  code,
  isDay,
  className = 'h-4 w-4',
}) => {
  if (code === 0) return isDay ? <Sun className={className} /> : <Moon className={className} />;
  if (code === 1 || code === 2) return <CloudSun className={className} />;
  if (code === 45 || code === 48) return <CloudFog className={className} />;
  if (code >= 51 && code <= 67) return <CloudRain className={className} />;
  if (code >= 71 && code <= 77) return <CloudSnow className={className} />;
  if (code >= 80 && code <= 82) return <CloudRain className={className} />;
  if (code >= 95) return <CloudLightning className={className} />;
  return <Cloud className={className} />;
};

const SIZE_LABEL: Record<WidgetSize, string> = {
  compact: 'صغير',
  medium: 'متوسط',
  large: 'كبير',
};

export const OrnateWidget: React.FC<OrnateWidgetProps> = ({
  now,
  settings,
  cityName,
  dates,
  entries,
  nextEntry,
  secondsToNext,
  dayProgress,
  skyPhase,
  weather,
  onCycleSize,
  onSelectSize,
}) => {
  const theme = getSkyTheme(skyPhase);
  const size = settings.widgetSize;
  const countdownFormatted = formatCountdown(secondsToNext, settings.useArabicIndicDigits);

  const containerPadding =
    size === 'compact'
      ? 'p-5 sm:p-6 max-w-md mx-auto'
      : size === 'large'
        ? 'p-7 sm:p-10 w-full'
        : 'p-6 sm:p-8 max-w-3xl mx-auto';

  const handleWidgetTap = (e: React.MouseEvent<HTMLDivElement>) => {
    // Allow inner size control buttons to handle their own click cleanly
    if ((e.target as HTMLElement).closest('button')) return;
    onCycleSize();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onCycleSize();
    }
  };

  const displayedPrayers =
    size === 'compact'
      ? entries.filter((p) => p.isNext || p.id === 'duha' || p.id === 'fajr' || p.id === 'maghrib').slice(0, 4)
      : entries;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleWidgetTap}
      onKeyDown={handleKeyDown}
      title="اضغط على الويدجيت لتغيير حجمه"
      className={`group relative cursor-pointer select-none overflow-hidden rounded-[28px] border shadow-2xl transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 ${theme.surfaceClass} ${containerPadding}`}
    >
      {/* Calm geometric corner arabesques */}
      <CornerArabesque className="absolute top-3 right-3 h-10 w-10 text-amber-200/45 sm:h-12 sm:w-12" />
      <CornerArabesque className="absolute top-3 left-3 h-10 w-10 -scale-x-100 text-amber-200/45 sm:h-12 sm:w-12" />
      <CornerArabesque className="absolute right-3 bottom-3 h-10 w-10 -scale-y-100 text-amber-200/35 sm:h-12 sm:w-12" />
      <CornerArabesque className="absolute bottom-3 left-3 h-10 w-10 scale-[-1] text-amber-200/35 sm:h-12 sm:w-12" />

      {/* Top metadata row (clean unboxed text with typographic separators) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-2 sm:px-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-white/80 sm:text-sm">
          <span className="font-semibold text-white">{cityName}</span>
          <span aria-hidden="true" className="text-white/40">
            ·
          </span>
          <span>{theme.labelAr}</span>
          {weather && (
            <>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums text-white/90">
                <WeatherIcon code={weather.weatherCode} isDay={weather.isDay} className="h-4 w-4 text-amber-200" />
                <span>{formatNumber(Math.round(weather.tempC), settings.useArabicIndicDigits)}°</span>
                <span className="hidden sm:inline text-white/75">{weather.conditionAr}</span>
              </span>
            </>
          )}
        </div>

        {/* Interactive size switcher (stop propagation handled above) */}
        <div className="flex items-center gap-1 rounded-xl bg-black/20 p-1">
          {(['compact', 'medium', 'large'] as WidgetSize[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSelectSize(s)}
              className={`min-h-[32px] whitespace-nowrap rounded-lg px-2.5 text-xs font-medium transition-colors ${
                size === s
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              {SIZE_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      {/* Prominent Hijri Date centerpiece + Clock */}
      <div
        className={`relative z-10 mt-6 flex flex-col items-center gap-6 px-2 ${
          size === 'large' ? 'lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-8' : ''
        }`}
      >
        {/* Clock face */}
        <div className={size === 'large' ? 'flex-1 flex justify-center' : 'w-full flex justify-center'}>
          <ClockFace
            now={now}
            styleId={settings.clockStyle}
            size={size}
            use24Hour={settings.use24Hour}
            useArabicIndic={settings.useArabicIndicDigits}
            accentHex={theme.accentHex}
            dayProgress={dayProgress}
            nextPrayerLabel={nextEntry.nameAr}
            countdownFormatted={countdownFormatted}
          />
        </div>

        {/* Prominent Hijri Date & Next Prayer Countdown */}
        <div
          className={`flex flex-col items-center text-center ${
            size === 'large' ? 'flex-1 lg:items-start lg:text-start' : 'w-full'
          }`}
        >
          <p className="text-xs text-white/75 sm:text-sm">{dates.weekdayAr}</p>
          <h2
            className={`font-display mt-1 font-bold leading-tight text-white ${
              size === 'compact'
                ? 'text-2xl sm:text-3xl'
                : size === 'large'
                  ? 'text-4xl sm:text-5xl'
                  : 'text-3xl sm:text-4xl'
            }`}
            style={{ textWrap: 'balance' }}
          >
            {dates.hijriFull}
          </h2>
          <p className="mt-1 text-xs text-white/75 sm:text-sm">{dates.gregorianFull} م</p>

          <div className="my-4 h-px w-full max-w-xs bg-white/15" />

          <div className="flex flex-col items-center lg:items-start">
            <span className="text-xs text-white/70">الوقت القادم</span>
            <div className="mt-1 flex flex-wrap items-baseline justify-center gap-3 lg:justify-start">
              <span
                className={`font-display font-bold ${
                  size === 'large' ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
                }`}
                style={{ color: theme.accentHex }}
              >
                {nextEntry.nameAr}
              </span>
              <span className="text-lg font-medium text-white tabular-nums">
                {nextEntry.formatted}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-white/85 tabular-nums">
              متبقي {countdownFormatted}
            </p>
          </div>
        </div>
      </div>

      {/* Horizontal prayer times strip (always includes Duha!) */}
      <div className="relative z-10 mt-6 border-t border-white/12 pt-5 px-1 sm:px-3">
        <div
          className={`grid gap-2 ${
            size === 'compact'
              ? 'grid-cols-2 sm:grid-cols-4'
              : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-7'
          }`}
        >
          {displayedPrayers.map((p) => {
            const isDuha = p.id === 'duha';
            return (
              <div
                key={p.id}
                className={`flex flex-col items-center justify-center rounded-2xl px-2 py-2.5 text-center transition-colors ${
                  p.isNext
                    ? 'bg-white/18 ring-1 ring-amber-200/50 text-white'
                    : isDuha
                      ? 'bg-amber-300/12 text-amber-50'
                      : p.isPassed
                        ? 'bg-white/[0.04] text-white/55'
                        : 'bg-white/[0.07] text-white/90'
                }`}
              >
                <span className={`text-xs font-medium ${p.isNext ? 'font-bold' : ''}`}>
                  {p.nameAr}
                </span>
                <span className="mt-1 text-sm font-bold tabular-nums">{p.formatted}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle tap-to-resize footer hint */}
      <div className="relative z-10 mt-4 flex items-center justify-center gap-1.5 text-[11px] text-white/55">
        {size === 'large' ? (
          <Minimize2 className="h-3.5 w-3.5" />
        ) : (
          <Maximize2 className="h-3.5 w-3.5" />
        )}
        <span>اضغط على الويدجيت لتبديل الحجم (صغير · متوسط · كبير)</span>
      </div>
    </div>
  );
};
