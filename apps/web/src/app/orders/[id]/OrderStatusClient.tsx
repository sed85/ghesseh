'use client';

import Image from 'next/image';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  MessageCircle,
  Send,
  Upload,
} from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { EmptyStateCard } from '@/components/PageStateViews';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import { formatJalaliDateTime, formatToman, toPersianDigits } from '@/lib/format';

export default function OrderStatusPage() {
  const params = useParams<{ id: string }>();
  const { orders, bankSettings } = usePrototype();

  const order = orders.find((o) => o.id === params.id);

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyStateCard
          title="سفارش یافت نشد"
          description="ممکن است شناسه سفارش معتبر نباشد. لیست سفارش‌ها در حساب کاربری شما موجود است."
          ctaLabel="رفتن به حساب کاربری"
          ctaHref="/account"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:py-8">
      <div>
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F5C4A] hover:underline"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت به سفارش‌های من</span>
        </Link>
      </div>

      {/* Status Header */}
      <section className="rounded-[28px] border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Image
              src={order.productCover}
              alt={order.productTitle}
              width={256}
              height={144}
              sizes="128px"
              className="aspect-video w-32 rounded-2xl bg-[#F4EBDD] object-cover"
            />
            <div>
              <span className="text-xs font-bold text-[#6C5E56]">کد پیگیری: {order.code}</span>
              <h1 className="font-story text-2xl text-[#2B2420] sm:text-3xl">{order.productTitle}</h1>
              <div className="mt-1 text-sm font-extrabold text-[#1F5C4A]">
                {formatToman(order.totalRial)}
              </div>
            </div>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Status-Specific Guidance */}
        {order.status === 'pending_payment' ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FDF2DD] p-4 text-sm text-[#8E5608]">
            <span>سفارش ثبت شده اما هنوز فیشی بارگذاری نشده است (مهلت تا ۴۸ ساعت).</span>
            <Link
              href={`/checkout/${order.id}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#E8A33D] px-4 py-2 text-xs font-extrabold text-[#2B2420]"
            >
              <Upload className="h-4 w-4" />
              <span>پرداخت و ارسال فیش</span>
            </Link>
          </div>
        ) : null}

        {order.status === 'pending_review' ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#E5F0EC] p-4 text-sm text-[#1F5C4A]">
            <span>فیش شما دریافت شد و در صف بررسی ادمین قرار دارد. برای تست می‌توانید در پنل ادمین تأییدش کنید.</span>
            <Link
              href="/admin"
              className="inline-flex min-h-[40px] items-center rounded-xl bg-[#1F5C4A] px-3.5 py-2 text-xs font-bold text-white"
            >
              بررسی در پنل ادمین
            </Link>
          </div>
        ) : null}

        {order.status === 'approved' ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
            <span className="inline-flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              واریز تأیید شد و دسترسی محصول در کتابخانه شما فعال است!
            </span>
            <Link
              href="/library"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#1F5C4A] px-5 py-2 text-xs font-bold text-white"
            >
              <BookOpen className="h-4 w-4" />
              <span>شروع گوش دادن</span>
            </Link>
          </div>
        ) : null}

        {order.status === 'rejected' ? (
          <div className="mt-5 space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <div className="flex items-start gap-2 font-bold">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
              <span>
                دلیل رد فیش: {order.receipt?.reviewNote ?? 'تصویر فیش نیاز به بررسی و ارسال مجدد دارد.'}
              </span>
            </div>
            <Link
              href={`/checkout/${order.id}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E8A33D] px-5 py-2 text-xs font-extrabold text-[#2B2420]"
            >
              <Upload className="h-4 w-4" />
              <span>ارسال مجدد فیش واریزی</span>
            </Link>
          </div>
        ) : null}
      </section>

      {/* Receipt Details if Uploaded */}
      {order.receipt ? (
        <section className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
          <h2 className="font-story text-xl text-[#1F5C4A]">مشخصات فیش ارسالی</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <Image
              src={order.receipt.imageUrl}
              alt="فیش واریزی"
              width={480}
              height={320}
              unoptimized
              className="max-h-56 w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] object-contain"
            />
            <div className="space-y-2 text-sm text-[#6C5E56]">
              <div>نام فایل: <strong className="text-[#2B2420]">{order.receipt.fileName}</strong></div>
              {order.receipt.cardLast4 ? (
                <div>۴ رقم کارت مبدأ: <strong className="text-[#2B2420]">{toPersianDigits(order.receipt.cardLast4)}</strong></div>
              ) : null}
              {order.receipt.paidAtLabel ? (
                <div>ساعت واریز: <strong className="text-[#2B2420]">{toPersianDigits(order.receipt.paidAtLabel)}</strong></div>
              ) : null}
              {order.receipt.bankRef ? (
                <div>شماره پیگیری: <strong className="text-[#2B2420]">{toPersianDigits(order.receipt.bankRef)}</strong></div>
              ) : null}
              <div>زمان ارسال: <strong className="text-[#2B2420]">{formatJalaliDateTime(order.receipt.submittedAt)}</strong></div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Order Event Timeline */}
      <section className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
        <h2 className="font-story text-xl text-[#1F5C4A]">تاریخچه رویدادهای سفارش</h2>
        <div className="mt-4 space-y-3">
          {order.events.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FBF6EE] px-4 py-3 text-sm"
            >
              <div>
                <div className="font-bold text-[#2B2420]">{ev.note}</div>
                <div className="text-xs text-[#6C5E56]">توسط: {ev.actorName}</div>
              </div>
              <span className="text-xs font-medium text-[#6C5E56]">
                {formatJalaliDateTime(ev.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Support Channels */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#E7DCCB] bg-[#F4EBDD]/70 p-5">
        <div className="text-sm font-bold text-[#2B2420]">
          سوالی درباره پرداخت یا تأیید فیش دارید؟ با پشتیبانی در ارتباط باشید:
        </div>
        <div className="flex gap-2">
          <a
            href={bankSettings.eitaaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#E8A33D] px-4 py-2 text-xs font-extrabold text-[#2B2420]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>پشتیبانی ایتا</span>
          </a>
          <a
            href={bankSettings.telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#FFFDF9] px-4 py-2 text-xs font-bold text-[#1F5C4A]"
          >
            <Send className="h-4 w-4" />
            <span>تلگرام</span>
          </a>
        </div>
      </section>
    </div>
  );
}
