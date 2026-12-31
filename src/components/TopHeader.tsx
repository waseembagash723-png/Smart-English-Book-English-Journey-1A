import { useState } from 'react';
import { Menu, X, LogIn, LogOut, ShieldCheck, Globe } from 'lucide-react';
import type { AppView, Lang, UserProfile } from '../types';
import PWAInstallButton from './PWAInstallButton';

interface TopHeaderProps {
  view: AppView;
  lang: Lang;
  user: UserProfile | null;
  isAdmin: boolean;
  onNavigate: (view: AppView) => void;
  onToggleLang: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export default function TopHeader({
  view,
  lang,
  user,
  isAdmin,
  onNavigate,
  onToggleLang,
  onSignIn,
  onSignOut,
}: TopHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAr = lang === 'ar';

  const navItems: Array<{ id: AppView; en: string; ar: string }> = [
    { id: 'journey', en: 'Book 1A', ar: 'كتاب 1A' },
    { id: 'audio-registry', en: 'QR Audio (72)', ar: 'الصوتيات وQR' },
    { id: 'dashboard', en: 'Progress', ar: 'تقدّمي' },
  ];

  const isActive = (id: AppView) => {
    if (view === id) return true;
    if (id === 'audio-registry' && (view === 'audio-player' || view === 'qr')) return true;
    return false;
  };

  const go = (id: AppView) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 h-16 bg-[#071A38] border-b border-[#C89B2B]/80 text-white shadow-md">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Sapphire & Champagne Gold Wordmark */}
        <button
          type="button"
          onClick={() => go('journey')}
          className="font-editorial text-xl font-bold tracking-tight text-[#ECD078] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isAr ? 'رحلة الإنجليزية 1A' : 'English Journey 1A'}
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const active = isActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`py-1 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer relative ${
                  active
                    ? 'text-[#ECD078] font-semibold'
                    : 'text-slate-200 hover:text-[#ECD078] font-medium'
                }`}
              >
                {isAr ? item.ar : item.en}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[20px] h-[2.5px] bg-[#C89B2B]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language + Install + Primary Action */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <PWAInstallButton lang={lang} variant="header" />
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#ECD078] hover:bg-white/10 border border-[#C89B2B]/55 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Switch language"
          >
            <Globe className="w-3.5 h-3.5" />
            {isAr ? 'EN' : 'العربية'}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => go('admin')}
              title={isAr ? 'لوحة الإدارة' : 'Admin'}
              className={`p-1.5 rounded-md border transition-colors cursor-pointer shrink-0 ${
                view === 'admin'
                  ? 'border-[#ECD078] text-[#ECD078] bg-white/10'
                  : 'border-[#C89B2B]/45 text-slate-200 hover:border-[#ECD078]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#071A38] bg-[#ECD078] hover:bg-[#F7E5A3] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isAr ? 'خروج' : 'Sign Out'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#071A38] bg-[#ECD078] hover:bg-[#F7E5A3] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              {isAr ? 'تسجيل الدخول' : 'Sign In'}
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="px-2.5 py-1.5 text-xs font-semibold text-[#ECD078] border border-[#C89B2B]/55 rounded-md cursor-pointer whitespace-nowrap"
          >
            {isAr ? 'EN' : 'ع'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 text-[#ECD078] hover:text-white cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#071A38] border-b border-[#C89B2B] px-4 py-3 space-y-1 shadow-lg">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className={`w-full text-start px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer ${
                isActive(item.id)
                  ? 'bg-white/10 text-[#F5D061] font-bold'
                  : 'text-slate-200 hover:bg-white/5'
              }`}
            >
              {isAr ? item.ar : item.en}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => go('admin')}
              className={`w-full text-start px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer ${
                view === 'admin' ? 'bg-white/10 text-[#F5D061] font-bold' : 'text-slate-200 hover:bg-white/5'
              }`}
            >
              {isAr ? 'الإدارة' : 'Admin'}
            </button>
          )}
          <div className="pt-2 border-t border-white/15 space-y-2">
            <PWAInstallButton lang={lang} variant="mobile" />
            {user ? (
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  setMobileOpen(false);
                }}
                className="w-full py-2.5 text-sm font-bold text-[#0B1E42] bg-[#F5D061] rounded-md cursor-pointer"
              >
                {isAr ? 'تسجيل الخروج' : 'Sign Out'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSignIn();
                  setMobileOpen(false);
                }}
                className="w-full py-2.5 text-sm font-bold text-[#0B1E42] bg-[#F5D061] rounded-md cursor-pointer"
              >
                {isAr ? 'تسجيل الدخول بـ Google' : 'Sign In with Google'}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
