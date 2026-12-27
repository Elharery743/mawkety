import React, { useEffect, useRef, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { ActiveAdhanSession, AdhanSourceConfig } from '../types';
import { playDefaultAdhanChime, stopAllSynthesizedAudio } from '../utils/audioEngine';
import { CornerArabesque } from './IslamicPattern';

interface AdhanOverlayProps {
  session: ActiveAdhanSession | null;
  sourceConfig: AdhanSourceConfig;
  resolvedObjectUrl: string | null;
  volume: number;
  keepScreenAwake: boolean;
  autoClose: boolean;
  onClose: () => void;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export const AdhanOverlay: React.FC<AdhanOverlayProps> = ({
  session,
  sourceConfig,
  resolvedObjectUrl,
  volume,
  keepScreenAwake,
  autoClose,
  onClose,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [isWakeLockActive, setIsWakeLockActive] = useState(false);

  const mediaUrl =
    sourceConfig.type === 'upload'
      ? resolvedObjectUrl
      : sourceConfig.type === 'url' && sourceConfig.url.trim()
        ? sourceConfig.url.trim()
        : null;

  const useVideoElement = !!session && session.mode === 'video' && !!mediaUrl;

  useEffect(() => {
    if (!session) return;
    setMediaError(null);

    // Screen Wake Lock API while Adhan is open
    let cancelled = false;
    const requestWakeLock = async () => {
      if (!keepScreenAwake) return;
      try {
        const nav = navigator as unknown as {
          wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        if (nav.wakeLock) {
          const sentinel = await nav.wakeLock.request('screen');
          if (cancelled) {
            await sentinel.release();
          } else {
            wakeLockRef.current = sentinel;
            setIsWakeLockActive(true);
          }
        }
      } catch {
        setIsWakeLockActive(false);
      }
    };
    requestWakeLock();

    let stopFallback: (() => void) | null = null;

    if (!mediaUrl) {
      stopFallback = playDefaultAdhanChime(session.isFajr, volume, () => {
        if (autoClose && !cancelled) {
          onClose();
        }
      });
    } else if (useVideoElement && videoRef.current) {
      videoRef.current.volume = Math.max(0, Math.min(1, volume));
      videoRef.current.play().catch(() => {
        setMediaError('تعذّر التشغيل التلقائي للفيديو — اضغط على زر التشغيل أو استخدم صوت الأذان الافتراضي.');
      });
    } else if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, volume));
      audioRef.current.play().catch(() => {
        setMediaError('تعذّر تشغيل الرابط أو الملف الصوتي — تأكد من صلاحية الرابط المباشر.');
      });
    }

    return () => {
      cancelled = true;
      if (stopFallback) stopFallback();
      stopAllSynthesizedAudio();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
        setIsWakeLockActive(false);
      }
    };
  }, [session, mediaUrl, useVideoElement, keepScreenAwake, autoClose, volume, onClose]);

  if (!session) return null;

  const handleEnded = () => {
    if (autoClose) {
      onClose();
    }
  };

  const handleStopAndClose = () => {
    stopAllSynthesizedAudio();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={session.titleAr}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-lg"
    >
      <div className="animate-calm-in relative w-full max-w-xl overflow-hidden rounded-[28px] border border-amber-200/25 bg-gradient-to-b from-[#0b1f3c] via-[#09182f] to-[#061121] p-7 text-center text-white shadow-2xl sm:p-9">
        <CornerArabesque className="absolute top-3 right-3 h-12 w-12 text-amber-200/40" />
        <CornerArabesque className="absolute top-3 left-3 h-12 w-12 -scale-x-100 text-amber-200/40" />
        <CornerArabesque className="absolute right-3 bottom-3 h-12 w-12 -scale-y-100 text-amber-200/30" />
        <CornerArabesque className="absolute bottom-3 left-3 h-12 w-12 scale-[-1] text-amber-200/30" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-300/15 text-amber-200">
            <Volume2 className="h-7 w-7" />
          </div>

          <p className="mt-4 text-sm text-amber-200/90">
            {session.isTest ? 'تجربة تشغيل الأذان' : session.isFajr ? 'الصلاة خير من النوم' : 'الله أكبر، الله أكبر'}
          </p>
          <h2 className="font-display mt-1 text-4xl font-bold text-white sm:text-5xl">
            {session.titleAr}
          </h2>
          <p className="mt-2 text-sm text-slate-300">{session.subtitleAr}</p>

          {useVideoElement && mediaUrl ? (
            <div className="mt-6 w-full overflow-hidden rounded-2xl border border-white/15 bg-black">
              <video
                ref={videoRef}
                src={mediaUrl}
                controls
                playsInline
                autoPlay
                onEnded={handleEnded}
                onError={() =>
                  setMediaError('تعذّر تشغيل الفيديو — قد يكون الرابط غير مباشر أو الصيغة غير مدعومة.')
                }
                className="max-h-72 w-full object-contain"
              />
            </div>
          ) : mediaUrl ? (
            <div className="mt-6 w-full rounded-2xl border border-white/10 bg-white/5 p-4">
              <audio
                ref={audioRef}
                src={mediaUrl}
                controls
                autoPlay
                onEnded={handleEnded}
                onError={() =>
                  setMediaError('تعذّر تشغيل الصوت — تأكد من أن الرابط يشير مباشرة إلى ملف صوتي (mp3).')
                }
                className="w-full"
              />
              {sourceConfig.fileName && (
                <p className="mt-2 text-xs text-slate-300">{sourceConfig.fileName}</p>
              )}
            </div>
          ) : (
            <div className="mt-6 w-full rounded-2xl border border-amber-200/15 bg-white/5 px-5 py-4 text-sm text-slate-200">
              يُشغَّل الآن التنبيه الصوتي الهادئ الافتراضي. يمكنك إضافة صوت الشيخ المفضل أو رابط فيديو من تبويب «الأذان».
            </div>
          )}

          {mediaError && (
            <p className="mt-3 text-xs leading-relaxed text-amber-300">{mediaError}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300">
            <span>{session.mode === 'video' ? 'وضع الفيديو' : 'وضع الصوت فقط'}</span>
            <span aria-hidden="true">·</span>
            <span>{isWakeLockActive ? 'الشاشة مبقية مضاءة' : 'يعمل ما دام التطبيق مفتوحاً'}</span>
            {autoClose && (
              <>
                <span aria-hidden="true">·</span>
                <span>إغلاق تلقائي بعد الانتهاء</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleStopAndClose}
            className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-300 px-8 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-200"
          >
            <X className="h-4 w-4" />
            <span>إيقاف وإغلاق</span>
          </button>
        </div>
      </div>
    </div>
  );
};
