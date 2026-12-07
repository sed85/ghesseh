'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Baby, CheckCircle2, Play, Sparkles } from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { EmptyStateCard } from '@/components/PageStateViews';
import { formatDurationClock, toPersianDigits } from '@/lib/format';

export default function LibraryPage() {
  const {
    role,
    user,
    activeChildId,
    setActiveChildId,
    products,
    hasAccessToProduct,
    progressMap,
    playEpisode,
  } = usePrototype();

  if (role === 'guest') {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12">
        <EmptyStateCard
          title="برای دیدن قصه‌های من وارد حساب شوید"
          description="پس از ورود با شماره موبایل، تمام پک‌های خریداری‌شده و قصه‌های رایگان در کتابخانه شما نمایش داده می‌شوند."
          ctaLabel="ورود یا ثبت‌نام با موبایل"
          ctaHref="/auth"
        />
      </div>
    );
  }

  const accessibleProducts = products.filter((p) => hasAccessToProduct(p.id));

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-story text-3xl text-[#1F5C4A]">قصه‌های من</h1>
          <p className="mt-1 text-sm text-[#6C5E56]">
            {toPersianDigits(accessibleProducts.length)} مجموعه فعال برای شنیدن
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-2xl border border-[#E7DCCB] bg-[#FFFDF9] p-1.5">
            <span className="px-2 text-xs font-bold text-[#6C5E56]">شنونده:</span>
            {user.childProfiles.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => setActiveChildId(child.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold transition ${
                  activeChildId === child.id
                    ? 'bg-[#1F5C4A] text-white'
                    : 'text-[#2B2420] hover:bg-[#F4EBDD]'
                }`}
              >
                <span>{child.avatarEmoji}</span>
                <span>{child.name}</span>
              </button>
            ))}
          </div>

          <Link
            href="/kids"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#E8A33D] px-5 py-2.5 text-sm font-extrabold text-[#2B2420] shadow-sm transition hover:bg-[#d8942e]"
          >
            <Baby className="h-5 w-5" />
            <span>ورود به فضای کودک</span>
          </Link>
        </div>
      </div>

      {accessibleProducts.length === 0 ? (
        <EmptyStateCard
          title="هنوز قصه‌ای در کتابخانه شما نیست"
          description="از فروشگاه، قصه رایگان هدیه را باز کنید یا پک قصه موردعلاقه کودکتان را انتخاب کنید."
          ctaLabel="رفتن به فروشگاه"
          ctaHref="/shop"
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {accessibleProducts.map((product) => {
            const completedCount = product.episodes.filter(
              (ep) => progressMap[ep.id]?.completed,
            ).length;
            const resumeEp =
              product.episodes.find(
                (ep) => progressMap[ep.id] && !progressMap[ep.id].completed,
              ) ?? product.episodes[0];

            return (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm"
              >
                <div className="flex gap-4">
                  <Link href={`/p/${product.slug}`} className="shrink-0">
                    <Image
                      src={product.coverUrl}
                      alt={product.title}
                      width={352}
                      height={198}
                      sizes="(max-width: 640px) 144px, 176px"
                      loading="lazy"
                      decoding="async"
                      className="aspect-video w-36 rounded-2xl bg-[#F4EBDD] object-cover shadow-sm sm:w-44"
                    />
                  </Link>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {product.isFree ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2DD] px-2.5 py-0.5 text-xs font-bold text-[#8E5608]">
                          <Sparkles className="h-3 w-3" />
                          رایگان
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E5F0EC] px-2.5 py-0.5 text-xs font-bold text-[#1F5C4A]">
                          <CheckCircle2 className="h-3 w-3" />
                          فعال
                        </span>
                      )}
                      <span className="text-xs font-medium text-[#6C5E56]">
                        {toPersianDigits(completedCount)} از {toPersianDigits(product.episodes.length)} قصه شنیده شده
                      </span>
                    </div>

                    <Link href={`/p/${product.slug}`}>
                      <h2 className="font-story text-2xl text-[#2B2420] hover:text-[#1F5C4A]">
                        {product.title}
                      </h2>
                    </Link>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4EBDD]">
                      <div
                        className="h-full rounded-full bg-[#1F5C4A] transition-all"
                        style={{
                          width: `${Math.round((completedCount / Math.max(1, product.episodes.length)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Episode Rows */}
                <div className="mt-4 space-y-2 border-t border-[#F4EBDD] pt-4">
                  {product.episodes.slice(0, 3).map((ep) => {
                    const prog = progressMap[ep.id];
                    return (
                      <Link
                        key={ep.id}
                        href={`/play/${ep.id}`}
                        onClick={() => playEpisode(ep.id)}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-[#FBF6EE] px-3.5 py-2.5 text-sm transition hover:bg-[#F4EBDD]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Play className="h-4 w-4 shrink-0 text-[#1F5C4A]" />
                          <span className="truncate font-medium text-[#2B2420]">
                            {toPersianDigits(ep.sortOrder)}. {ep.title}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-[#6C5E56]">
                          {prog?.completed
                            ? 'شنیده شده'
                            : prog?.positionSec
                              ? `ادامه از ${formatDurationClock(prog.positionSec)}`
                              : formatDurationClock(ep.durationSec)}
                        </span>
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <Link
                    href={`/p/${product.slug}`}
                    className="text-xs font-bold text-[#6C5E56] hover:text-[#1F5C4A]"
                  >
                    مشاهده همه قسمت‌ها
                  </Link>
                  {resumeEp ? (
                    <Link
                      href={`/play/${resumeEp.id}`}
                      onClick={() => playEpisode(resumeEp.id)}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#1F5C4A] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#164437]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>{progressMap[resumeEp.id] ? 'ادامه قصه' : 'شروع پخش'}</span>
                    </Link>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
