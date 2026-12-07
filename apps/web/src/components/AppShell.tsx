'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Baby,
  BookOpen,
  Home,
  LayoutDashboard,
  RotateCcw,
  Server,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  User,
  X,
} from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { StickyMiniPlayer } from '@/components/StickyMiniPlayer';
import { getNativeBridge, withBasePath } from '@/lib/serverConfig';
import type { Role } from '@/types/domain';

const NAV_ITEMS = [
  { href: '/', label: 'خانه', Icon: Home },
  { href: '/library', label: 'قصه‌های من', Icon: BookOpen },
  { href: '/shop', label: 'فروشگاه', Icon: ShoppingBag },
  { href: '/account', label: 'حساب', Icon: User },
];

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: 'guest', label: 'مهمان' },
  { value: 'user', label: 'والد' },
  { value: 'support', label: 'پشتیبان' },
  { value: 'owner', label: 'مدیر کل' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { role, setRole, resetDemoData, toasts, dismissToast, orders, showToast } = usePrototype();
  const [serverModalOpen, setServerModalOpen] = useState(false);
  const [serverUrlDraft, setServerUrlDraft] = useState('');
  const [demoToolsOpen, setDemoToolsOpen] = useState(false);

  const openServerModal = () => {
    const bridge = getNativeBridge();
    setServerUrlDraft(bridge ? bridge.getServerUrl() : 'http://192.168.50.132:3000');
    setServerModalOpen(true);
  };

  const handleSaveServerUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const bridge = getNativeBridge();
    if (bridge) {
      bridge.setServerUrl(serverUrlDraft.trim());
      setServerModalOpen(false);
    } else {
      showToast('در نسخه وب، آدرس سرور از فایل .env تنظیم می‌شود.', 'info');
      setServerModalOpen(false);
    }
  };

  const isKidsMode = pathname.startsWith('/kids');
  const isPlayerMode = pathname.startsWith('/play/');
  const isAdminMode = pathname.startsWith('/admin');
  const pendingReviewCount = orders.filter((o) => o.status === 'pending_review').length;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Prototype Control Strip (collapsed by default for customer-friendly view; toggleable from footer or inside /admin) */}
      {!isKidsMode && (demoToolsOpen || isAdminMode) ? (
        <div className="border-b border-[#E7DCCB] bg-[#2B2420] px-3 py-2 text-xs text-[#FBF6EE]">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#E8A33D] px-2.5 py-0.5 font-bold text-[#2B2420]">
                ابزار پیش‌نمایش
              </span>
              <span className="hidden text-[#FBF6EE]/80 sm:inline">
                تغییر سریع نقش کاربری و دسترسی به پنل مدیریت
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[#FBF6EE]/70">نمای نقش:</span>
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRole(opt.value)}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    role === opt.value
                      ? 'bg-[#1F5C4A] text-white ring-1 ring-[#E8A33D]'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                  }`}
                >
                  {opt.label}
                </button>
              ))}

              <Link
                href="/admin"
                className="mr-1 inline-flex items-center gap-1 rounded-lg bg-[#E8A33D]/20 px-2.5 py-1 font-bold text-[#E8A33D] transition hover:bg-[#E8A33D]/30"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>پنل ادمین</span>
                {pendingReviewCount > 0 ? (
                  <span className="rounded-full bg-[#E8A33D] px-1.5 text-[10px] text-[#2B2420]">
                    {pendingReviewCount}
                  </span>
                ) : null}
              </Link>

              <button
                type="button"
                onClick={openServerModal}
                title="تنظیم آدرس سرور"
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-white/85 transition hover:bg-white/20 hover:text-white"
              >
                <Server className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">سرور</span>
              </button>

              <button
                type="button"
                onClick={resetDemoData}
                title="بازنشانی داده‌ها"
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-white/80 transition hover:bg-white/20 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">بازنشانی</span>
              </button>

              {!isAdminMode ? (
                <button
                  type="button"
                  onClick={() => setDemoToolsOpen(false)}
                  title="بستن نوار ابزار"
                  aria-label="بستن نوار ابزار"
                  className="inline-flex items-center justify-center rounded-lg bg-white/10 p-1 text-white/80 transition hover:bg-white/20 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Desktop & Mobile Top Header (hidden in Kids & Fullscreen Player) */}
      {!isKidsMode && !isPlayerMode ? (
        <header className="sticky top-0 z-30 border-b border-[#E7DCCB]/80 bg-[#FBF6EE]/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-[#E7DCCB] bg-[#FFFDF9] shadow-sm">
                <Image
                  src={withBasePath('/images/narrator-owl.webp')}
                  alt="لوگوی آوای قصه"
                  width={88}
                  height={88}
                  sizes="44px"
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <div className="font-story text-xl leading-none text-[#1F5C4A]">آوای قصه</div>
                <div className="mt-0.5 text-[11px] font-medium text-[#6C5E56]">
                  قصه‌های صوتی امن کودک و خانواده
                </div>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex" aria-label="ناوبری اصلی">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold transition ${
                      active
                        ? 'bg-[#1F5C4A] text-white shadow-sm'
                        : 'text-[#2B2420] hover:bg-[#F4EBDD]'
                    }`}
                  >
                    <item.Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/kids"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#1F5C4A]/20 bg-[#E5F0EC] px-3.5 py-2 text-xs font-bold text-[#1F5C4A] transition hover:bg-[#d5e8e1] sm:text-sm"
              >
                <Baby className="h-4 w-4" />
                <span>فضای کودک</span>
              </Link>

              {role === 'guest' ? (
                <Link
                  href="/auth"
                  className="inline-flex min-h-[44px] items-center rounded-2xl bg-[#E8A33D] px-4 py-2 text-xs font-bold text-[#2B2420] shadow-sm transition hover:bg-[#d8942e] sm:text-sm"
                >
                  ورود / ثبت‌نام
                </Link>
              ) : (
                <Link
                  href={isAdminMode ? '/' : '/account'}
                  className="hidden min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#E7DCCB] bg-[#FFFDF9] px-3.5 py-2 text-xs font-bold text-[#2B2420] transition hover:bg-[#F4EBDD] sm:inline-flex"
                >
                  <ShieldCheck className="h-4 w-4 text-[#1F5C4A]" />
                  <span>{isAdminMode ? 'بازگشت به سایت' : 'حساب والد'}</span>
                </Link>
              )}
            </div>
          </div>
        </header>
      ) : null}

      <main className={`flex-1 ${!isKidsMode && !isPlayerMode ? 'pb-24 md:pb-10' : ''}`}>
        {children}
      </main>

      {/* Footer (only in parent/storefront pages) */}
      {!isKidsMode && !isPlayerMode && !isAdminMode ? (
        <footer className="border-t border-[#E7DCCB] bg-[#F4EBDD]/60 px-4 py-8 pb-28 md:pb-10">
          <div className="mx-auto grid max-w-[1200px] gap-6 md:grid-cols-3">
            <div>
              <h3 className="font-story text-xl text-[#1F5C4A]">آوای قصه</h3>
              <p className="mt-2 text-sm leading-7 text-[#6C5E56]">
                بستر فارسی فروش و پخش امن قصه‌های صوتی کودک و خانواده، با میزبانی داخلی و فضای
                اختصاصی والدین و کودکان.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#2B2420]">دسترسی سریع</h4>
              <ul className="mt-2.5 space-y-2 text-sm text-[#6C5E56]">
                <li>
                  <Link href="/shop" className="hover:text-[#1F5C4A]">
                    فروشگاه پک‌های قصه
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#1F5C4A]">
                    درباره ما و راویان
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#1F5C4A]">
                    پشتیبانی در ایتا و تلگرام
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#1F5C4A]">
                    قوانین و سیاست بازگشت وجه
                  </Link>
                </li>
              </ul>
            </div>
            <div className="rounded-2xl border border-[#E7DCCB] bg-[#FFFDF9] p-4 text-xs leading-6 text-[#6C5E56]">
              <strong className="block text-sm text-[#1F5C4A]">پخش آنلاین امن و بدون دانلود</strong>
              تمامی قصه‌ها بدون تبلیغات و فقط به‌صورت آنلاین روی سایت و اپ پخش می‌شوند؛ امکان دانلود
              فایل یا ذخیره آفلاین وجود ندارد. پس از تأیید کارت‌به‌کارت، دسترسی دائمی به مجموعه در
              حساب کاربری و فضای کودک شما فعال می‌شود.
            </div>
          </div>

          <div className="mx-auto mt-6 flex max-w-[1200px] flex-wrap items-center justify-between gap-3 border-t border-[#E7DCCB] pt-4 text-xs text-[#6C5E56]">
            <span>© آوای قصه — قصه‌های صوتی امن برای کودکان و خانواده‌ها</span>
            <button
              type="button"
              onClick={() => setDemoToolsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7DCCB] bg-[#FFFDF9] px-3 py-1.5 font-bold text-[#6C5E56] transition hover:bg-[#F4EBDD] hover:text-[#1F5C4A]"
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>{demoToolsOpen ? 'بستن ابزار دمو و نقش‌ها' : 'ابزار دمو و تغییر نقش'}</span>
            </button>
          </div>
        </footer>
      ) : null}

      {/* Mobile Bottom Navigation (4 core options per spec) */}
      {!isKidsMode && !isPlayerMode ? (
        <nav
          aria-label="ناوبری پایین موبایل"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E7DCCB] bg-[#FFFDF9]/95 px-2 py-1.5 backdrop-blur-md md:hidden"
        >
          <div className="grid grid-cols-4 gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-bold transition ${
                    active
                      ? 'bg-[#E5F0EC] text-[#1F5C4A]'
                      : 'text-[#6C5E56] hover:bg-[#F4EBDD]/70'
                  }`}
                >
                  <item.Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}

      {/* Persistent Sticky Mini-Player */}
      <StickyMiniPlayer />

      {/* Toast Notifications */}
      <div
        className="pointer-events-none fixed left-4 top-16 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const toneStyle =
            toast.tone === 'success'
              ? 'border-[#1F5C4A]/30 bg-[#1F5C4A] text-white'
              : toast.tone === 'warning'
                ? 'border-[#E8A33D] bg-[#FDF2DD] text-[#2B2420]'
                : toast.tone === 'error'
                  ? 'border-rose-300 bg-rose-700 text-white'
                  : 'border-[#E7DCCB] bg-[#2B2420] text-[#FBF6EE]';
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto animate-fade-up flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${toneStyle}`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="بستن اعلان"
                className="rounded-lg p-1 opacity-80 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Configurable Server Modal */}
      {serverModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="animate-fade-up w-full max-w-md rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-story text-2xl text-[#1F5C4A]">تنظیم آدرس سرور</h3>
              <button
                type="button"
                onClick={() => setServerModalOpen(false)}
                className="rounded-xl p-2 text-[#6C5E56] hover:bg-[#F4EBDD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-6 text-[#6C5E56]">
              در اپلیکیشن اندروید (APK)، می‌توانید هر زمان بدون نیاز به بیلد مجدد، نشانی سرور متصل
              را تغییر دهید یا به حالت آفلاین داخلی برگردید.
            </p>
            <form onSubmit={handleSaveServerUrl} className="mt-4 space-y-3">
              <input
                type="url"
                dir="ltr"
                value={serverUrlDraft}
                onChange={(e) => setServerUrlDraft(e.target.value)}
                placeholder="http://192.168.50.132:3000"
                className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-left text-sm font-bold outline-none focus:border-[#1F5C4A]"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="min-h-[46px] flex-1 rounded-2xl bg-[#1F5C4A] px-4 text-sm font-bold text-white hover:bg-[#164437]"
                >
                  اتصال به سرور جدید
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const bridge = getNativeBridge();
                    if (bridge) {
                      bridge.resetToOffline();
                    }
                    setServerModalOpen(false);
                  }}
                  className="min-h-[46px] rounded-2xl border border-[#E7DCCB] bg-[#F4EBDD] px-4 text-xs font-bold text-[#2B2420]"
                >
                  حالت آفلاین داخلی
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
