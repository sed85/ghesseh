'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Baby,
  Download,
  KeyRound,
  Laptop,
  LogOut,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { EmptyStateCard } from '@/components/PageStateViews';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import { formatJalaliDateTime, formatToman, toLatinDigits, toPersianDigits } from '@/lib/format';

export default function AccountPage() {
  const {
    role,
    setRole,
    user,
    updateUserName,
    addChildProfile,
    sessions,
    revokeSession,
    orders,
    showToast,
  } = usePrototype();

  const [nameInput, setNameInput] = useState(user.name);
  const [childName, setChildName] = useState('');
  const [childYear, setChildYear] = useState('1400');
  const [childEmoji, setChildEmoji] = useState('🦊');
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  if (role === 'guest') {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12">
        <EmptyStateCard
          title="هنوز وارد حساب کاربری نشده‌اید"
          description="برای مدیریت پروفایل کودک، مشاهده سفارش‌ها و دستگاه‌های فعال، با شماره موبایل خود وارد شوید."
          ctaLabel="ورود یا ثبت‌نام"
          ctaHref="/auth"
        />
      </div>
    );
  }

  const userOrders = orders.filter((o) => o.userMobile === user.mobile || o.userId === user.id);

  const handleAddChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName.trim()) {
      showToast('نام کودک را وارد کنید.', 'warning');
      return;
    }
    const yearNum = Number(toLatinDigits(childYear)) || 1400;
    addChildProfile({
      name: childName.trim(),
      birthYear: yearNum,
      age: Math.max(1, 1405 - yearNum),
      avatarEmoji: childEmoji,
      favoriteColor: '#1F5C4A',
    });
    setChildName('');
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-story text-3xl text-[#1F5C4A]">حساب کاربری والد</h1>
          <p className="mt-1 text-sm text-[#6C5E56]">
            شماره موبایل: <span className="font-bold text-[#2B2420]">{toPersianDigits(user.mobile)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInstallGuideOpen(true)}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#1F5C4A]/30 bg-[#E5F0EC] px-4 py-2 text-sm font-bold text-[#1F5C4A] transition hover:bg-[#d5e8e1]"
          >
            <Download className="h-4 w-4" />
            <span>راهنمای نصب اپ (PWA)</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('guest')}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-bold text-rose-800 transition hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            <span>خروج از حساب</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Parent Info & Security */}
        <section className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm lg:col-span-6">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-[#1F5C4A]" />
            <h2 className="font-story text-2xl text-[#2B2420]">مشخصات والد و امنیت</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="min-h-[48px] flex-1 rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-sm font-medium outline-none focus:border-[#1F5C4A]"
            />
            <button
              type="button"
              onClick={() => updateUserName(nameInput)}
              className="min-h-[48px] rounded-2xl bg-[#1F5C4A] px-5 text-sm font-bold text-white transition hover:bg-[#164437]"
            >
              ذخیره نام
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#FBF6EE] p-4">
            <div>
              <div className="text-sm font-bold text-[#2B2420]">رمز عبور حساب</div>
              <div className="text-xs text-[#6C5E56]">امکان تغییر رمز در هر زمان</div>
            </div>
            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#E7DCCB] bg-[#FFFDF9] px-3.5 py-2 text-xs font-bold text-[#1F5C4A] hover:bg-[#F4EBDD]"
            >
              <KeyRound className="h-4 w-4" />
              <span>تغییر رمز</span>
            </button>
          </div>

          {/* Active Device Sessions (Max 2 devices) */}
          <div className="space-y-3 border-t border-[#F4EBDD] pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#2B2420]">دستگاه‌های فعال همزمان</h3>
              <span className="rounded-full bg-[#FDF2DD] px-3 py-0.5 text-xs font-bold text-[#8E5608]">
                {toPersianDigits(sessions.length)} از {toPersianDigits(user.maxDevices)} دستگاه
              </span>
            </div>
            <p className="text-xs text-[#6C5E56]">
              هر حساب حداکثر تا {toPersianDigits(user.maxDevices)} دستگاه همزمان را پشتیبانی می‌کند؛ با
              ورود دستگاه سوم، قدیمی‌ترین نشست خودکار خارج می‌شود.
            </p>

            <div className="space-y-2.5">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F0EC] text-[#1F5C4A]">
                      {sess.deviceLabel.includes('گوشی') ? (
                        <Smartphone className="h-5 w-5" />
                      ) : (
                        <Laptop className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-sm font-bold text-[#2B2420]">
                        <span>{sess.deviceLabel}</span>
                        {sess.isCurrent ? (
                          <span className="rounded-full bg-[#1F5C4A] px-2 py-0.5 text-[10px] text-white">
                            این دستگاه
                          </span>
                        ) : null}
                      </div>
                      <div className="text-xs text-[#6C5E56]">
                        {sess.browser} • آخرین فعالیت: {formatJalaliDateTime(sess.lastSeenAt)}
                      </div>
                    </div>
                  </div>

                  {!sess.isCurrent ? (
                    <button
                      type="button"
                      onClick={() => revokeSession(sess.id)}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>خروج</span>
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Child Profiles */}
        <section className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Baby className="h-5 w-5 text-[#E8A33D]" />
              <h2 className="font-story text-2xl text-[#2B2420]">پروفایل کودکان</h2>
            </div>
            <Link href="/kids" className="text-xs font-bold text-[#1F5C4A] hover:underline">
              باز کردن فضای کودک
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {user.childProfiles.map((child) => (
              <div
                key={child.id}
                className="flex items-center gap-3 rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] p-3.5"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFFDF9] text-2xl shadow-sm">
                  {child.avatarEmoji}
                </div>
                <div>
                  <div className="text-base font-bold text-[#2B2420]">{child.name}</div>
                  <div className="text-xs text-[#6C5E56]">
                    {toPersianDigits(child.age)} ساله (تولد {toPersianDigits(child.birthYear)})
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddChild} className="space-y-3 rounded-2xl border border-dashed border-[#E7DCCB] bg-[#FBF6EE] p-4">
            <div className="text-xs font-bold text-[#1F5C4A]">افزودن پروفایل کودک جدید</div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                placeholder="نام کودک"
                className="min-h-[44px] rounded-xl border border-[#E7DCCB] bg-[#FFFDF9] px-3 text-sm outline-none"
              />
              <input
                type="text"
                inputMode="numeric"
                value={childYear}
                onChange={(e) => setChildYear(e.target.value)}
                placeholder="سال تولد (مثلاً ۱۴۰۰)"
                className="min-h-[44px] rounded-xl border border-[#E7DCCB] bg-[#FFFDF9] px-3 text-sm outline-none"
              />
              <select
                value={childEmoji}
                onChange={(e) => setChildEmoji(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#E7DCCB] bg-[#FFFDF9] px-3 text-sm outline-none"
              >
                <option value="🦊">🦊 روباه</option>
                <option value="🐑">🐑 بره</option>
                <option value="🐸">🐸 قورباغه</option>
                <option value="🦉">🦉 جغد دانا</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#E8A33D] px-4 py-2 text-xs font-extrabold text-[#2B2420] transition hover:bg-[#d8942e]"
            >
              <Plus className="h-4 w-4" />
              <span>افزودن کودک</span>
            </button>
          </form>
        </section>
      </div>

      {/* Order History */}
      <section className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-[#1F5C4A]" />
          <h2 className="font-story text-2xl text-[#2B2420]">سفارش‌ها و فیش‌های من</h2>
        </div>

        <div className="space-y-3">
          {userOrders.map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] p-4"
            >
              <div className="flex items-center gap-3.5">
                <Image
                  src={order.productCover}
                  alt={order.productTitle}
                  width={112}
                  height={112}
                  sizes="56px"
                  loading="lazy"
                  decoding="async"
                  className="h-14 w-14 rounded-xl object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-[#1F5C4A]">{order.code}</span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#2B2420]">{order.productTitle}</div>
                  <div className="text-xs text-[#6C5E56]">
                    {formatToman(order.totalRial)} • {formatJalaliDateTime(order.createdAt)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {order.status === 'pending_payment' || order.status === 'rejected' ? (
                  <Link
                    href={`/checkout/${order.id}`}
                    className="inline-flex min-h-[42px] items-center rounded-xl bg-[#E8A33D] px-4 py-2 text-xs font-extrabold text-[#2B2420] hover:bg-[#d8942e]"
                  >
                    {order.status === 'rejected' ? 'ارسال فیش جدید' : 'پرداخت و آپلود فیش'}
                  </Link>
                ) : null}
                <Link
                  href={`/orders/${order.id}`}
                  className="inline-flex min-h-[42px] items-center rounded-xl border border-[#E7DCCB] bg-[#FFFDF9] px-4 py-2 text-xs font-bold text-[#1F5C4A] hover:bg-[#F4EBDD]"
                >
                  جزئیات سفارش
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PWA Install Guide Modal */}
      {installGuideOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="animate-fade-up w-full max-w-md rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-story text-2xl text-[#1F5C4A]">راهنمای نصب اپلیکیشن (PWA)</h3>
              <button
                type="button"
                onClick={() => setInstallGuideOpen(false)}
                className="rounded-xl p-2 text-[#6C5E56] hover:bg-[#F4EBDD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-[#2B2420]">
              <div className="rounded-2xl bg-[#FBF6EE] p-4">
                <strong className="block text-[#1F5C4A]">در گوشی‌های اندروید (Chrome):</strong>
                دکمه سه‌نقطه بالای مرورگر را بزنید و گزینه «نصب اپلیکیشن / Add to Home Screen» را
                انتخاب کنید.
              </div>
              <div className="rounded-2xl bg-[#FBF6EE] p-4">
                <strong className="block text-[#1F5C4A]">در آیفون و آیپد (Safari):</strong>
                در مرورگر Safari دکمه اشتراک‌گذاری (Share) پایین صفحه را بزنید و گزینه
                «Add to Home Screen» را انتخاب کنید.
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mock Change Password Modal */}
      {passwordModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="animate-fade-up w-full max-w-sm rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-story text-2xl text-[#1F5C4A]">تغییر رمز عبور</h3>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="rounded-xl p-2 text-[#6C5E56] hover:bg-[#F4EBDD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPasswordModalOpen(false);
                showToast('رمز عبور جدید با موفقیت ثبت شد.', 'success');
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="password"
                placeholder="رمز فعلی"
                className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-sm outline-none"
              />
              <input
                type="password"
                placeholder="رمز جدید (حداقل ۶ کاراکتر)"
                className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-sm outline-none"
              />
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-2xl bg-[#1F5C4A] text-sm font-bold text-white hover:bg-[#164437]"
              >
                تأیید تغییر رمز
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
