import React, { useEffect } from 'react';
import { Bell, Sun, X } from 'lucide-react';
import { ActiveVoiceAlert } from '../types';
import { playVoiceAlert, stopAllSynthesizedAudio } from '../utils/audioEngine';
import { CornerArabesque } from './IslamicPattern';

interface VoiceAlertOverlayProps {
  alert: ActiveVoiceAlert | null;
  volume: number;
  onClose: () => void;
}

export const VoiceAlertOverlay: React.FC<VoiceAlertOverlayProps> = ({
  alert,
  volume,
  onClose,
}) => {
  useEffect(() => {
    if (!alert) return;
    let cancelled = false;

    const stop = playVoiceAlert(alert.messageAr, volume, () => {
      if (!cancelled) {
        onClose();
      }
    });

    return () => {
      cancelled = true;
      stop();
      stopAllSynthesizedAudio();
    };
  }, [alert, volume, onClose]);

  if (!alert) return null;

  const isDuha = alert.id === 'duha';

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={alert.titleAr}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <div className="animate-calm-in relative w-full max-w-md overflow-hidden rounded-[26px] border border-amber-200/25 bg-gradient-to-b from-[#172846] to-[#0c1a30] p-7 text-center text-white shadow-2xl">
        <CornerArabesque className="absolute top-3 right-3 h-9 w-9 text-amber-200/40" />
        <CornerArabesque className="absolute top-3 left-3 h-9 w-9 -scale-x-100 text-amber-200/40" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-300/18 text-amber-200">
            {isDuha ? <Sun className="h-7 w-7" /> : <Bell className="h-7 w-7" />}
          </div>

          <p className="mt-4 text-xs text-amber-200/85">
            {alert.isTest ? 'تجربة التنبيه الصوتي' : alert.titleAr}
          </p>
          <h3 className="font-display mt-2 text-3xl font-bold leading-snug text-white">
            {alert.messageAr}
          </h3>
          <p className="mt-2 text-sm text-slate-300 tabular-nums">{alert.timeFormatted}</p>

          <button
            type="button"
            onClick={() => {
              stopAllSynthesizedAudio();
              onClose();
            }}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-300 px-7 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-200"
          >
            <X className="h-4 w-4" />
            <span>إغلاق</span>
          </button>
        </div>
      </div>
    </div>
  );
};
