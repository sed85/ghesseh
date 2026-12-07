'use client';

import Image from 'next/image';
import Link from 'next/link';
import { RefreshCw, WifiOff } from 'lucide-react';
import { withBasePath } from '@/lib/serverConfig';

export function StoryCardSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-4 shadow-sm">
      <div className="aspect-square w-full rounded-2xl bg-[#EFE6D8]" />
      <div className="mt-4 h-5 w-3/4 rounded-lg bg-[#EFE6D8]" />
      <div className="mt-2 h-4 w-full rounded-lg bg-[#F4EBDD]" />
      <div className="mt-4 flex items-center justify-between">
        <div className="h-6 w-24 rounded-lg bg-[#EFE6D8]" />
        <div className="h-11 w-24 rounded-2xl bg-[#EFE6D8]" />
      </div>
    </div>
  );
}

export function EmptyStateCard({
  title,
  description,
  ctaLabel,
  ctaHref,
  onAction,
}: {
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="animate-fade-up mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] px-6 py-10 text-center shadow-sm">
      <div className="mb-4 h-28 w-28 overflow-hidden rounded-full border-4 border-[#F4EBDD] bg-[#FBF6EE] p-1 shadow-inner">
        <Image
          src={withBasePath('/images/narrator-owl.webp')}
          alt="راوی قصه"
          width={160}
          height={160}
          sizes="112px"
          className="h-full w-full rounded-full object-cover"
        />
      </div>
      <h3 className="font-story text-2xl text-[#1F5C4A]">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-[#6C5E56]">{description}</p>
      {ctaLabel && ctaHref ? (
        <Link
          href={ctaHref}
          className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#E8A33D] px-6 py-3 text-sm font-bold text-[#2B2420] shadow-sm transition hover:bg-[#d8942e]"
        >
          {ctaLabel}
        </Link>
      ) : null}
      {ctaLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#1F5C4A] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#164437]"
        >
          {ctaLabel}
        </button>
      ) : null}
    </div>
  );
}

export function ErrorStateCard({
  title = 'در بارگذاری اطلاعات مشکلی پیش آمد',
  description = 'لطفاً اتصال اینترنت خود را بررسی کرده و دوباره تلاش کنید.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-rose-200 bg-rose-50/70 px-6 py-8 text-center">
      <h3 className="text-lg font-bold text-rose-900">{title}</h3>
      <p className="mt-2 text-sm text-rose-800">{description}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#1F5C4A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#164437]"
        >
          <RefreshCw className="h-4 w-4" />
          <span>تلاش دوباره</span>
        </button>
      ) : null}
    </div>
  );
}

export function OfflineNoticeBanner() {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <div className="flex items-center gap-2.5">
        <WifiOff className="h-5 w-5 shrink-0 text-amber-700" />
        <span>اتصال اینترنت برقرار نیست — برای پخش آنلاین قصه‌ها و ثبت سفارش اتصال اینترنت لازم است.</span>
      </div>
    </div>
  );
}
