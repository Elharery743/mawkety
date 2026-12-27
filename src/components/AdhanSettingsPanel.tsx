import React, { useState } from 'react';
import {
  Bell,
  ExternalLink,
  Film,
  Info,
  Link as LinkIcon,
  Music,
  Play,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DUHA_ALERT_MESSAGE,
  PRE_DHUHR_ALERT_MESSAGE,
  RECITER_GOOGLE_LINKS,
} from '../data/presets';
import { AdhanMode, AppSettings, MainPrayerId, SpecialAlertId } from '../types';
import { MediaSlotKey } from '../utils/mediaStorage';

interface AdhanSettingsPanelProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onUploadMedia: (slot: MediaSlotKey, file: File) => Promise<void>;
  onSaveMediaUrl: (slot: MediaSlotKey, url: string) => void;
  onClearMedia: (slot: MediaSlotKey) => Promise<void>;
  onTestAdhan: (prayerId: MainPrayerId) => void;
  onTestVoiceAlert: (id: SpecialAlertId) => void;
}

export const AdhanSettingsPanel: React.FC<AdhanSettingsPanelProps> = ({
  settings,
  onUpdateSettings,
  onUploadMedia,
  onSaveMediaUrl,
  onClearMedia,
  onTestAdhan,
  onTestVoiceAlert,
}) => {
  const [regularUrlDraft, setRegularUrlDraft] = useState(
    settings.regularAdhan.type === 'url' ? settings.regularAdhan.url : ''
  );
  const [fajrUrlDraft, setFajrUrlDraft] = useState(
    settings.fajrAdhan.type === 'url' ? settings.fajrAdhan.url : ''
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 3000);
  };

  const handleFileChange = async (slot: MediaSlotKey, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await onUploadMedia(slot, file);
    showTempFeedback(slot === 'fajr' ? 'تم حفظ ملف أذان الفجر محلياً.' : 'تم حفظ ملف الأذان محلياً.');
    e.target.value = '';
  };

  const handleSaveUrl = (slot: MediaSlotKey) => {
    const raw = (slot === 'fajr' ? fajrUrlDraft : regularUrlDraft).trim();
    if (!raw) {
      showTempFeedback('يرجى إدخال رابط مباشر صحيح أولاً.');
      return;
    }
    onSaveMediaUrl(slot, raw);
    showTempFeedback(slot === 'fajr' ? 'تم حفظ رابط أذان الفجر.' : 'تم حفظ رابط الأذان.');
  };

  const toggleMode = (mode: AdhanMode) => {
    onUpdateSettings({ adhanMode: mode });
  };

  return (
    <div className="space-y-6">
      {/* Playback mode & behavior */}
      <section className="rounded-[24px] border border-white/15 bg-black/25 p-5 backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">تشغيل الأذان التلقائي</h2>
            <p className="mt-1 text-sm text-white/75">
              اختر طريقة العرض والتحكم التلقائي عند دخول وقت الصلاة.
            </p>
          </div>
          {feedback && (
            <span className="text-xs font-medium text-amber-200">{feedback}</span>
          )}
        </div>

        {/* Video vs Audio only segmented control */}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <span className="text-sm font-medium text-white/85">وضع التشغيل:</span>
          <div className="inline-flex items-center gap-1 rounded-xl bg-black/30 p-1">
            <button
              type="button"
              onClick={() => toggleMode('audio')}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition-colors ${
                settings.adhanMode === 'audio'
                  ? 'bg-amber-300 text-slate-950'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <Music className="h-4 w-4" />
              <span>صوت فقط</span>
            </button>
            <button
              type="button"
              onClick={() => toggleMode('video')}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition-colors ${
                settings.adhanMode === 'video'
                  ? 'bg-amber-300 text-slate-950'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <Film className="h-4 w-4" />
              <span>فيديو</span>
            </button>
          </div>
        </div>

        {/* Toggles */}
        <div className="mt-5 divide-y divide-white/10">
          {[
            {
              key: 'autoOpenAdhan' as const,
              title: 'فتح شاشة الأذان تلقائياً عند الموعد',
              desc: 'تظهر شاشة الأذان الهادئة فور حلول وقت الصلاة.',
              value: settings.autoOpenAdhan,
            },
            {
              key: 'keepScreenAwake' as const,
              title: 'إبقاء الشاشة مضاءة أثناء الأذان',
              desc: 'يمنع انطفاء الشاشة طوال مدة تشغيل الأذان.',
              value: settings.keepScreenAwake,
            },
            {
              key: 'autoCloseAdhan' as const,
              title: 'إغلاق تلقائي فور انتهاء الأذان',
              desc: 'تُغلق شاشة الأذان تلقائياً بمجرد انتهاء الصوت أو الفيديو.',
              value: settings.autoCloseAdhan,
            },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="text-xs text-white/65">{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={item.value}
                onClick={() => onUpdateSettings({ [item.key]: !item.value })}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  item.value ? 'bg-amber-300' : 'bg-white/20'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-slate-950 shadow transition-transform ${
                    item.value ? '-translate-x-6' : '-translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Volume slider */}
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-white/10 pt-4">
          <label htmlFor="adhan-volume" className="text-sm font-medium text-white/85">
            مستوى الصوت:
          </label>
          <input
            id="adhan-volume"
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={settings.volume}
            onChange={(e) => onUpdateSettings({ volume: Number(e.target.value) })}
            className="h-2 w-48 cursor-pointer accent-amber-300"
          />
          <span className="text-xs text-white/80 tabular-nums">
            {Math.round(settings.volume * 100)}%
          </span>
        </div>

        {/* Test buttons for Adhan + Duha + Pre-Dhuhr */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onTestAdhan('dhuhr')}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl bg-amber-300 px-4 text-xs font-bold text-slate-950 hover:bg-amber-200 sm:text-sm"
          >
            <Play className="h-4 w-4" />
            <span>تجربة الأذان العادي</span>
          </button>
          <button
            type="button"
            onClick={() => onTestAdhan('fajr')}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-amber-200/30 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20 sm:text-sm"
          >
            <Play className="h-4 w-4" />
            <span>تجربة أذان الفجر</span>
          </button>
          <button
            type="button"
            onClick={() => onTestVoiceAlert('duha')}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20 sm:text-sm"
          >
            <Sun className="h-4 w-4 text-amber-200" />
            <span>تجربة: {DUHA_ALERT_MESSAGE}</span>
          </button>
          <button
            type="button"
            onClick={() => onTestVoiceAlert('pre_dhuhr')}
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20 sm:text-sm"
          >
            <Bell className="h-4 w-4 text-amber-200" />
            <span>تجربة: {PRE_DHUHR_ALERT_MESSAGE}</span>
          </button>
        </div>

        {/* Honest browser limitation note */}
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-white/12 bg-white/[0.05] p-3.5 text-xs leading-relaxed text-white/80">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
          <p>
            ملاحظة مهمة: متصفحات الويب لا تستطيع إيقاظ شاشة هاتف مقفلة تماماً من وضع السكون، وتعمل ميزة الأذان والتنبيهات الصوتية تلقائياً ما دام التطبيق مفتوحاً.
          </p>
        </div>
      </section>

      {/* Media upload & direct URL inputs */}
      <section className="rounded-[24px] border border-white/15 bg-black/25 p-5 backdrop-blur-md sm:p-6">
        <h2 className="font-display text-2xl font-bold text-white">ملفات وروابط الأذان الخاصة بك</h2>
        <p className="mt-1 text-sm text-white/75">
          ارفع ملف صوت أو فيديو من جهازك (يُحفظ محلياً) أو الصق رابطاً مباشراً لكل من الأذان العادي وأذان الفجر.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {/* Regular Adhan */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-4">
            <h3 className="text-base font-bold text-white">الأذان العادي (الظهر، العصر، المغرب، العشاء)</h3>
            <p className="mt-1 text-xs text-white/70">
              المصدر الحالي:{' '}
              {settings.regularAdhan.type === 'default'
                ? 'التنبيه الهادئ الافتراضي'
                : settings.regularAdhan.fileName || settings.regularAdhan.url}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-white/12 px-3.5 text-xs font-semibold text-white hover:bg-white/20">
                <Upload className="h-4 w-4" />
                <span>رفع صوت/فيديو</span>
                <input
                  type="file"
                  accept="audio/*,video/*"
                  className="hidden"
                  onChange={(e) => handleFileChange('regular', e)}
                />
              </label>
              {settings.regularAdhan.type !== 'default' && (
                <button
                  type="button"
                  onClick={async () => {
                    await onClearMedia('regular');
                    setRegularUrlDraft('');
                    showTempFeedback('تمت استعادة الصوت الافتراضي.');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-500/20 px-3 text-xs font-medium text-red-100 hover:bg-red-500/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>إزالة</span>
                </button>
              )}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="url"
                dir="ltr"
                value={regularUrlDraft}
                onChange={(e) => setRegularUrlDraft(e.target.value)}
                placeholder="https://example.com/adhan.mp3"
                className="min-h-[40px] flex-1 rounded-xl border border-white/15 bg-black/30 px-3 text-xs text-white placeholder-white/40 focus:border-amber-300 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSaveUrl('regular')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-300/90 px-3 text-xs font-bold text-slate-950 hover:bg-amber-200"
              >
                <LinkIcon className="h-3.5 w-3.5" />
                <span>حفظ</span>
              </button>
            </div>
          </div>

          {/* Fajr Adhan */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-4">
            <h3 className="text-base font-bold text-white">أذان الفجر («الصلاة خير من النوم»)</h3>
            <p className="mt-1 text-xs text-white/70">
              المصدر الحالي:{' '}
              {settings.fajrAdhan.type === 'default'
                ? 'التنبيه الهادئ الافتراضي'
                : settings.fajrAdhan.fileName || settings.fajrAdhan.url}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-white/12 px-3.5 text-xs font-semibold text-white hover:bg-white/20">
                <Upload className="h-4 w-4" />
                <span>رفع صوت/فيديو</span>
                <input
                  type="file"
                  accept="audio/*,video/*"
                  className="hidden"
                  onChange={(e) => handleFileChange('fajr', e)}
                />
              </label>
              {settings.fajrAdhan.type !== 'default' && (
                <button
                  type="button"
                  onClick={async () => {
                    await onClearMedia('fajr');
                    setFajrUrlDraft('');
                    showTempFeedback('تمت استعادة صوت أذان الفجر الافتراضي.');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-500/20 px-3 text-xs font-medium text-red-100 hover:bg-red-500/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>إزالة</span>
                </button>
              )}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="url"
                dir="ltr"
                value={fajrUrlDraft}
                onChange={(e) => setFajrUrlDraft(e.target.value)}
                placeholder="https://example.com/fajr-adhan.mp3"
                className="min-h-[40px] flex-1 rounded-xl border border-white/15 bg-black/30 px-3 text-xs text-white placeholder-white/40 focus:border-amber-300 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSaveUrl('fajr')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-300/90 px-3 text-xs font-bold text-slate-950 hover:bg-amber-200"
              >
                <LinkIcon className="h-3.5 w-3.5" />
                <span>حفظ</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Google Search Links for famous reciters */}
      <section className="rounded-[24px] border border-white/15 bg-black/25 p-5 backdrop-blur-md sm:p-6">
        <h2 className="font-display text-2xl font-bold text-white">روابط بحث جوجل لأصوات المشايخ</h2>
        <p className="mt-1 text-sm text-white/75">
          افتح نتائج بحث مباشرة للأذان العادي ولأذان الفجر («الصلاة خير من النوم») ثم ارفع الملف أو الصق رابطه المباشر بالأعلى.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {RECITER_GOOGLE_LINKS.map((reciter) => (
            <div
              key={reciter.id}
              className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.05] p-4"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-white">{reciter.nameAr}</h3>
                <p className="mt-0.5 text-xs text-white/70">{reciter.roleAr}</p>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={reciter.regularAudioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-between rounded-xl bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20"
                >
                  <span>أذان عادي (صوت MP3)</span>
                  <ExternalLink className="h-3.5 w-3.5 text-amber-200" />
                </a>
                <a
                  href={reciter.regularVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-between rounded-xl bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20"
                >
                  <span>أذان عادي (فيديو)</span>
                  <ExternalLink className="h-3.5 w-3.5 text-amber-200" />
                </a>
                <a
                  href={reciter.fajrAudioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-between rounded-xl bg-amber-300/15 px-3 text-xs font-medium text-amber-100 hover:bg-amber-300/25"
                >
                  <span>أذان الفجر — صوت</span>
                  <ExternalLink className="h-3.5 w-3.5 text-amber-200" />
                </a>
                <a
                  href={reciter.fajrVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-between rounded-xl bg-amber-300/15 px-3 text-xs font-medium text-amber-100 hover:bg-amber-300/25"
                >
                  <span>أذان الفجر — فيديو</span>
                  <ExternalLink className="h-3.5 w-3.5 text-amber-200" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
