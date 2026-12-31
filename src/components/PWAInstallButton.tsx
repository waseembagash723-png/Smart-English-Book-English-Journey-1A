import { useState } from 'react';
import { Download, Share, X, Smartphone } from 'lucide-react';
import type { Lang } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Lang;
  variant?: 'header' | 'mobile';
}

export default function PWAInstallButton({ lang, variant = 'header' }: PWAInstallButtonProps) {
  const isAr = lang === 'ar';
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonClasses =
    variant === 'mobile'
      ? 'w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-[#071A38] bg-[#ECD078] hover:bg-[#F7E5A3] rounded-md transition-colors cursor-pointer'
      : 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#ECD078] hover:bg-white/10 border border-[#C89B2B]/55 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClasses}>
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{isAr ? 'تثبيت التطبيق' : 'Install App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071A38]/65 backdrop-blur-[2px] p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            dir={isAr ? 'rtl' : 'ltr'}
            className="w-full max-w-sm rounded-2xl bg-white border border-[#CBD5E1] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#071A38] text-white px-5 py-4 flex items-center justify-between border-b-2 border-[#C89B2B]">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#ECD078]" />
                <h3 className="font-bold text-base">
                  {isAr ? 'تثبيت English Journey 1A' : 'Install English Journey 1A'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-sm text-[#334155] leading-relaxed">
              {isIOS ? (
                <ol className="list-decimal list-inside space-y-2">
                  <li>
                    {isAr ? (
                      <>
                        اضغط زر <strong className="text-[#071A38]">المشاركة</strong>{' '}
                        <Share className="w-3.5 h-3.5 inline text-[#1D4ED8]" /> في أسفل متصفح Safari.
                      </>
                    ) : (
                      <>
                        Tap the <strong className="text-[#071A38]">Share</strong>{' '}
                        <Share className="w-3.5 h-3.5 inline text-[#1D4ED8]" /> button in Safari.
                      </>
                    )}
                  </li>
                  <li>
                    {isAr ? (
                      <>
                        مرّر للأسفل واضغط <strong className="text-[#071A38]">إضافة إلى الشاشة الرئيسية</strong>.
                      </>
                    ) : (
                      <>
                        Scroll down and tap{' '}
                        <strong className="text-[#071A38]">Add to Home Screen</strong>.
                      </>
                    )}
                  </li>
                </ol>
              ) : (
                <ol className="list-decimal list-inside space-y-2">
                  <li>
                    {isAr ? (
                      <>
                        افتح الرابط في متصفح <strong className="text-[#071A38]">Chrome</strong> مباشرةً (خارج معاينة التطبيق).
                      </>
                    ) : (
                      <>
                        Open the app link directly in{' '}
                        <strong className="text-[#071A38]">Chrome</strong> or Edge.
                      </>
                    )}
                  </li>
                  <li>
                    {isAr ? (
                      <>
                        اضغط قائمة المتصفح <strong className="text-[#071A38]">⋮</strong> ثم اختر{' '}
                        <strong className="text-[#071A38]">تثبيت التطبيق / إضافة إلى الشاشة الرئيسية</strong>.
                      </>
                    ) : (
                      <>
                        Tap the browser menu <strong className="text-[#071A38]">⋮</strong> and select{' '}
                        <strong className="text-[#071A38]">Install app / Add to Home screen</strong>.
                      </>
                    )}
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full mt-2 py-2.5 rounded-lg bg-[#071A38] hover:bg-[#0F2D5E] text-[#ECD078] font-bold text-xs cursor-pointer transition-colors"
              >
                {isAr ? 'حسناً، فهمت' : 'Got it'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
