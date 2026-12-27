import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-amber-300 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-200 sm:text-sm"
      >
        <Download className="h-4 w-4" />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:text-sm"
        >
          <Share className="h-4 w-4" />
          <span>تثبيت على آيفون</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
            <div className="animate-calm-in w-full max-w-sm rounded-3xl border border-white/15 bg-[#0f223d] p-6 text-white shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">تثبيت مواقيتي على الشاشة الرئيسية</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-200">
                <li>١. اضغط على زر المشاركة (Share) في شريط سفاري السفلي.</li>
                <li>٢. اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</li>
                <li>٣. اضغط «إضافة» ليظهر الويدجيت كتطبيق مستقل على هاتفك.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-xl bg-amber-300 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-200"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed top-16 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/30 bg-amber-950/90 px-4 py-2 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-md">
      <WifiOff className="h-4 w-4 text-amber-300" />
      <span>وضع عدم الاتصال — مواقيت الصلاة تعمل محلياً بدقة</span>
    </div>
  );
};
