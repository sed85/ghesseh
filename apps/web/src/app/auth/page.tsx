'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { KeyRound, Lock, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { isValidIranMobile, normalizeIranMobile, toLatinDigits, toPersianDigits } from '@/lib/format';
import { withBasePath } from '@/lib/serverConfig';

type AuthStep = 'mobile' | 'password' | 'otp' | 'register_details' | 'reset_password';

export default function AuthPage() {
  const router = useRouter();
  const { loginMockAs, showToast, addChildProfile } = usePrototype();

  const [step, setStep] = useState<AuthStep>('mobile');
  const [mobileInput, setMobileInput] = useState('۰۹۱۲۳۴۵۶۷۸۹');
  const [accountMode, setAccountMode] = useState<'existing' | 'new' | 'precreated'>('existing');
  const [otpInput, setOtpInput] = useState('');
  const [countdown, setCountdown] = useState(120);
  const [password, setPassword] = useState('');
  const [parentName, setParentName] = useState('');
  const [childName, setChildName] = useState('');
  const [childYear, setChildYear] = useState('۱۳۹۹');

  useEffect(() => {
    if (step !== 'otp' || countdown <= 0) return;
    const t = window.setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [countdown, step]);

  const normalizedMobile = normalizeIranMobile(mobileInput);

  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIranMobile(mobileInput)) {
      showToast('شماره موبایل را با قالب صحیح ۰۹xxxxxxxxx وارد کنید.', 'warning');
      return;
    }

    if (normalizedMobile === '09123456789') {
      setAccountMode('existing');
      setStep('password');
    } else if (normalizedMobile === '09120001122') {
      setAccountMode('precreated');
      setCountdown(120);
      setStep('otp');
      showToast('کد تأیید برای حساب پیش‌ساخته ارسال شد (کد آزمایشی: ۱۲۳۴۵).', 'info');
    } else {
      setAccountMode('new');
      setCountdown(120);
      setStep('otp');
      showToast('کد تأیید پیامکی ۵ رقمی ارسال شد (کد آزمایشی: ۱۲۳۴۵).', 'info');
    }
  };

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      showToast('رمز عبور باید حداقل ۶ کاراکتر باشد.', 'warning');
      return;
    }
    loginMockAs('user', normalizedMobile, 'مریم رضایی');
    router.push('/library');
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = toLatinDigits(otpInput).trim();
    if (code !== '12345') {
      showToast('کد واردشده نادرست است. در پیش‌نمونه از کد ۱۲۳۴۵ استفاده کنید.', 'error');
      return;
    }
    if (accountMode === 'existing') {
      loginMockAs('user', normalizedMobile, 'مریم رضایی');
      router.push('/library');
      return;
    }
    if (accountMode === 'precreated') {
      showToast('حساب پیش‌ساخته شناسایی شد! لطفاً رمز عبور خود را تعیین کنید.', 'success');
      setStep('reset_password');
      return;
    }
    setStep('register_details');
  };

  const handleCompleteRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || password.length < 6) {
      showToast('نام والد و رمز عبور (حداقل ۶ کاراکتر) الزامی است.', 'warning');
      return;
    }
    loginMockAs('user', normalizedMobile, parentName.trim());
    if (childName.trim()) {
      const year = Number(toLatinDigits(childYear)) || 1399;
      addChildProfile({
        name: childName.trim(),
        birthYear: year,
        age: Math.max(1, 1405 - year),
        avatarEmoji: '🦊',
        favoriteColor: '#1F5C4A',
      });
    }
    router.push('/library');
  };

  const handleSetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      showToast('رمز عبور جدید باید حداقل ۶ کاراکتر باشد.', 'warning');
      return;
    }
    loginMockAs('user', normalizedMobile, accountMode === 'precreated' ? 'کاربر دوره حضوری' : 'مریم رضایی');
    router.push('/library');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-8 sm:py-12">
      <div className="animate-fade-up rounded-[28px] border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-md sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="h-20 w-20 overflow-hidden rounded-3xl border-2 border-[#E7DCCB] bg-[#FBF6EE]">
            <Image
              src={withBasePath('/images/narrator-owl.webp')}
              alt="ورود به آوای قصه"
              width={160}
              height={160}
              sizes="80px"
              priority
              className="h-full w-full object-cover"
            />
          </div>
          <h1 className="font-story mt-4 text-3xl text-[#1F5C4A]">ورود و ثبت‌نام والدین</h1>
          <p className="mt-1 text-sm text-[#6C5E56]">
            {step === 'mobile' && 'شماره موبایل خود را وارد کنید (اعداد فارسی خودکار تبدیل می‌شوند)'}
            {step === 'password' && `ورود با شماره ${toPersianDigits(normalizedMobile)}`}
            {step === 'otp' && `کد ۵ رقمی ارسال‌شده به ${toPersianDigits(normalizedMobile)} را وارد کنید`}
            {step === 'register_details' && 'تکمیل ثبت‌نام و ساخت پروفایل خانواده'}
            {step === 'reset_password' &&
              (accountMode === 'precreated'
                ? 'حساب شما قبلاً توسط ادمین ساخته شده؛ رمز عبور جدید تعیین کنید'
                : 'تعیین رمز عبور جدید')}
          </p>
        </div>

        {/* Step 1: Mobile */}
        {step === 'mobile' ? (
          <form onSubmit={handleMobileSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-[#2B2420]" htmlFor="mobile-input">
                شماره موبایل
              </label>
              <div className="relative">
                <Smartphone className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6C5E56]" />
                <input
                  id="mobile-input"
                  type="tel"
                  inputMode="numeric"
                  dir="ltr"
                  value={mobileInput}
                  onChange={(e) => setMobileInput(e.target.value)}
                  placeholder="09123456789"
                  className="min-h-[54px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] pr-11 pl-4 text-left text-base font-bold tracking-wider outline-none focus:border-[#1F5C4A]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[56px] w-full rounded-2xl bg-[#1F5C4A] text-base font-extrabold text-white shadow-sm transition hover:bg-[#164437]"
            >
              ادامه
            </button>

            <details className="rounded-2xl border border-dashed border-[#E7DCCB] bg-[#FBF6EE] p-3 text-xs">
              <summary className="cursor-pointer font-bold text-[#1F5C4A]">
                ورود سریع با شماره‌های نمونه (برای تست)
              </summary>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setMobileInput('۰۹۱۲۳۴۵۶۷۸۹')}
                  className="rounded-xl bg-[#FFFDF9] px-2.5 py-1.5 font-bold text-[#2B2420] ring-1 ring-[#E7DCCB] hover:bg-[#F4EBDD]"
                >
                  کاربر ثبت‌نام‌شده (۰۹۱۲۳۴۵۶۷۸۹)
                </button>
                <button
                  type="button"
                  onClick={() => setMobileInput('۰۹۱۲۰۰۰۱۱۲۲')}
                  className="rounded-xl bg-[#FFFDF9] px-2.5 py-1.5 font-bold text-[#2B2420] ring-1 ring-[#E7DCCB] hover:bg-[#F4EBDD]"
                >
                  کاربر دوره حضوری (۰۹۱۲۰۰۰۱۱۲۲)
                </button>
                <button
                  type="button"
                  onClick={() => setMobileInput('۰۹۳۵۷۷۷۸۸۹۹')}
                  className="rounded-xl bg-[#FFFDF9] px-2.5 py-1.5 font-bold text-[#2B2420] ring-1 ring-[#E7DCCB] hover:bg-[#F4EBDD]"
                >
                  کاربر جدید (۰۹۳۵۷۷۷۸۸۹۹)
                </button>
              </div>
            </details>
          </form>
        ) : null}

        {/* Step 2a: Password */}
        {step === 'password' ? (
          <form onSubmit={handlePasswordLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-[#2B2420]" htmlFor="password-input">
                رمز عبور
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6C5E56]" />
                <input
                  id="password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="حداقل ۶ کاراکتر"
                  className="min-h-[54px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] pr-11 pl-4 text-sm outline-none focus:border-[#1F5C4A]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[56px] w-full rounded-2xl bg-[#1F5C4A] text-base font-extrabold text-white shadow-sm transition hover:bg-[#164437]"
            >
              ورود به حساب
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setCountdown(120);
                  setStep('otp');
                  showToast('کد یک‌بارمصرف پیامک شد (کد آزمایشی: ۱۲۳۴۵).', 'info');
                }}
                className="text-[#1F5C4A] hover:underline"
              >
                ورود با کد پیامکی (OTP)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountMode('existing');
                  setCountdown(120);
                  setStep('otp');
                  showToast('کد بازیابی رمز ارسال شد (کد آزمایشی: ۱۲۳۴۵).', 'info');
                }}
                className="text-[#8E5608] hover:underline"
              >
                فراموشی رمز عبور
              </button>
            </div>

            <button
              type="button"
              onClick={() => setStep('mobile')}
              className="w-full text-center text-xs font-bold text-[#6C5E56] hover:underline"
            >
              تغییر شماره موبایل
            </button>
          </form>
        ) : null}

        {/* Step 2b: OTP */}
        {step === 'otp' ? (
          <form onSubmit={handleOtpVerify} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-[#2B2420]" htmlFor="otp-input">
                کد تأیید ۵ رقمی پیامک‌شده را وارد کنید
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6C5E56]" />
                <input
                  id="otp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={5}
                  dir="ltr"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="12345"
                  className="min-h-[56px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] pr-11 pl-4 text-center text-xl font-extrabold tracking-[0.4em] outline-none focus:border-[#1F5C4A]"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-[#6C5E56]">
                <span>اعتبار کد: {toPersianDigits(countdown)} ثانیه</span>
                <button
                  type="button"
                  disabled={countdown > 0}
                  onClick={() => {
                    setCountdown(120);
                    showToast('کد جدید ارسال شد: ۱۲۳۴۵', 'info');
                  }}
                  className="font-bold text-[#1F5C4A] disabled:opacity-40"
                >
                  ارسال مجدد کد
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[56px] w-full rounded-2xl bg-[#E8A33D] text-base font-extrabold text-[#2B2420] shadow-sm transition hover:bg-[#d8942e]"
            >
              تأیید کد پیامکی
            </button>

            <button
              type="button"
              onClick={() => setStep('mobile')}
              className="w-full text-center text-xs font-bold text-[#6C5E56] hover:underline"
            >
              بازگشت و ویرایش شماره
            </button>
          </form>
        ) : null}

        {/* Step 3: Registration Details */}
        {step === 'register_details' ? (
          <form onSubmit={handleCompleteRegistration} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-bold text-[#2B2420]">نام والد</label>
              <input
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="مثلاً: فاطمه کریمی"
                className="min-h-[50px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-sm outline-none focus:border-[#1F5C4A]"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold text-[#2B2420]">رمز عبور (حداقل ۶ کاراکتر)</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="min-h-[50px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-sm outline-none focus:border-[#1F5C4A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#FBF6EE] p-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#6C5E56]">نام کودک (اختیاری)</label>
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="مثلاً: آریا"
                  className="min-h-[44px] w-full rounded-xl border border-[#E7DCCB] bg-[#FFFDF9] px-3 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#6C5E56]">سال تولد شمسی</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={childYear}
                  onChange={(e) => setChildYear(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#E7DCCB] bg-[#FFFDF9] px-3 text-sm outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1F5C4A] text-base font-extrabold text-white shadow-sm transition hover:bg-[#164437]"
            >
              <Sparkles className="h-5 w-5" />
              <span>ساخت حساب و ورود</span>
            </button>
          </form>
        ) : null}

        {/* Step 3b: Set / Reset Password */}
        {step === 'reset_password' ? (
          <form onSubmit={handleSetPassword} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-bold text-[#2B2420]">رمز عبور جدید</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="حداقل ۶ کاراکتر"
                className="min-h-[52px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-sm outline-none focus:border-[#1F5C4A]"
              />
            </div>
            <button
              type="submit"
              className="min-h-[56px] w-full rounded-2xl bg-[#1F5C4A] text-base font-extrabold text-white shadow-sm transition hover:bg-[#164437]"
            >
              ثبت رمز و ورود به کتابخانه
            </button>
          </form>
        ) : null}

        <div className="mt-6 border-t border-[#F4EBDD] pt-4 text-center">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C5E56] hover:text-[#1F5C4A]"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>ورود همکاران و پشتیبانی</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
