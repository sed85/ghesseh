'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpenText,
  CheckCircle2,
  Clock,
  Headphones,
  Lock,
  Play,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { EmptyStateCard } from '@/components/PageStateViews';
import {
  formatDurationClock,
  formatDurationHuman,
  formatToman,
  toPersianDigits,
} from '@/lib/format';

export default function ProductDetailsPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    products,
    role,
    isOnline,
    hasAccessToProduct,
    playEpisode,
    createOrder,
    showToast,
  } = usePrototype();

  const product = products.find((p) => p.slug === params.slug);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12">
        <EmptyStateCard
          title="محصول موردنظر پیدا نشد"
          description="ممکن است آدرس محصول تغییر کرده باشد. می‌توانید تمام قصه‌ها را در فروشگاه ببینید."
          ctaLabel="بازگشت به فروشگاه"
          ctaHref="/shop"
        />
      </div>
    );
  }

  const owned = hasAccessToProduct(product.id);
  const totalSec = product.episodes.reduce((sum, ep) => sum + ep.durationSec, 0);
  const previewEpisode = product.episodes.find((ep) => ep.isPreview) ?? product.episodes[0];
  const activeImage = product.galleryUrls[selectedImageIdx] ?? product.coverUrl;

  const handleBuy = () => {
    if (role === 'guest') {
      showToast('برای ثبت سفارش ابتدا با شماره موبایل وارد شوید.', 'info');
      router.push('/auth');
      return;
    }
    const order = createOrder(product.id);
    if (order) {
      router.push(`/checkout/${order.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-4 py-6 sm:py-8">
      <div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F5C4A] hover:underline"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت به فروشگاه</span>
        </Link>
      </div>

      {/* Top Product Overview */}
      <section className="grid items-start gap-8 rounded-[28px] border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm sm:p-8 lg:grid-cols-12">
        {/* 4-Image Gallery (16:9 friendly, zero cropping) */}
        <div className="no-media-save space-y-3 lg:col-span-6" onContextMenu={(e) => e.preventDefault()}>
          <div className="aspect-video overflow-hidden rounded-3xl border border-[#E7DCCB] bg-[#F4EBDD]">
            <Image
              src={activeImage}
              alt={product.title}
              width={800}
              height={450}
              sizes="(max-width: 1024px) 94vw, 560px"
              priority
              fetchPriority="high"
              className="h-full w-full object-contain transition duration-300"
            />
          </div>
          {product.galleryUrls.length > 1 ? (
            <div className="grid grid-cols-4 gap-2.5">
              {product.galleryUrls.slice(0, 4).map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-video overflow-hidden rounded-2xl border-2 bg-[#F4EBDD] transition ${
                    idx === selectedImageIdx
                      ? 'border-[#1F5C4A] ring-2 ring-[#E8A33D]/50'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={url}
                    alt={`تصویر ${toPersianDigits(idx + 1)}`}
                    width={240}
                    height={135}
                    sizes="140px"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Info & Main Purchase/Play CTA */}
        <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FDF2DD] px-3 py-1 text-xs font-bold text-[#8E5608]">
                {product.category === 'stories'
                  ? 'قصه صوتی کودکانه'
                  : product.category === 'bundle'
                    ? 'بسته کامل + PDF'
                    : 'دوره آموزشی والدین'}
              </span>
              <span className="rounded-full bg-[#E5F0EC] px-3 py-1 text-xs font-bold text-[#1F5C4A]">
                {product.topic}
              </span>
              <span className="rounded-full bg-[#F4EBDD] px-3 py-1 text-xs font-bold text-[#2B2420]">
                رده سنی {toPersianDigits(product.ageFrom)} تا {toPersianDigits(product.ageTo)} سال
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F4EBDD] px-3 py-1 text-xs font-bold text-[#2B2420]">
                <Headphones className="h-3.5 w-3.5 text-[#1F5C4A]" />
                {toPersianDigits(product.episodes.length)} قسمت
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F4EBDD] px-3 py-1 text-xs font-bold text-[#2B2420]">
                <Clock className="h-3.5 w-3.5 text-[#E8A33D]" />
                {formatDurationHuman(totalSec)}
              </span>
              {owned ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>در کتابخانه شما فعال است</span>
                </span>
              ) : null}
            </div>

            <h1 className="font-story text-3xl text-[#2B2420] sm:text-4xl">{product.title}</h1>
            <p className="text-base font-medium text-[#1F5C4A]">{product.subtitle}</p>
            <p className="text-sm leading-8 text-[#6C5E56] sm:text-base">{product.description}</p>

            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-xl border border-[#E7DCCB] bg-[#FBF6EE] px-3 py-1 text-xs font-medium text-[#6C5E56]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FBF6EE] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#6C5E56]">
                  {product.isFree
                    ? 'هدیه رایگان'
                    : owned
                      ? 'وضعیت دسترسی'
                      : product.category === 'courses'
                        ? 'قیمت دوره کامل (دسترسی دائمی)'
                        : product.category === 'stories'
                          ? 'قیمت این قصه (دسترسی دائمی)'
                          : 'قیمت پک کامل (دسترسی دائمی)'}
                </div>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold text-[#1F5C4A]">
                    {owned && !product.isFree ? 'خریداری شده' : formatToman(product.priceRial)}
                  </span>
                  {product.compareAtPriceRial && !product.isFree && !owned ? (
                    <span className="text-sm text-[#6C5E56] line-through">
                      {formatToman(product.compareAtPriceRial)}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {owned ? (
                  <Link
                    href={`/play/${product.episodes[0].id}`}
                    onClick={() => playEpisode(product.episodes[0].id)}
                    className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl bg-[#1F5C4A] px-7 py-3 text-base font-extrabold text-white shadow-md transition hover:bg-[#164437]"
                  >
                    <Play className="h-5 w-5 fill-current" />
                    <span>شروع گوش دادن</span>
                  </Link>
                ) : product.isFree ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (role === 'guest') {
                        showToast('برای پخش کامل قصه رایگان وارد حساب شوید یا پیش‌نمایش را بشنوید.', 'info');
                        router.push('/auth');
                      } else {
                        playEpisode(product.episodes[0].id);
                        router.push(`/play/${product.episodes[0].id}`);
                      }
                    }}
                    className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl bg-[#1F5C4A] px-7 py-3 text-base font-extrabold text-white shadow-md transition hover:bg-[#164437]"
                  >
                    <Sparkles className="h-5 w-5" />
                    <span>دریافت و پخش رایگان</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleBuy}
                    className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl bg-[#E8A33D] px-7 py-3 text-base font-extrabold text-[#2B2420] shadow-md transition hover:bg-[#d8942e]"
                  >
                    <ShoppingBag className="h-5 w-5" />
                    <span>
                      {product.category === 'courses'
                        ? 'خرید دوره آموزشی'
                        : product.category === 'stories'
                          ? 'خرید این قصه'
                          : 'خرید پک قصه'}
                    </span>
                  </button>
                )}

                {previewEpisode && !owned ? (
                  <button
                    type="button"
                    onClick={() => {
                      playEpisode(previewEpisode.id, { previewOnly: true });
                      if (isOnline) {
                        showToast('پخش آنلاین پیش‌نمایش ۳۰ ثانیه‌ای آغاز شد.', 'info');
                      }
                    }}
                    className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border border-[#1F5C4A]/30 bg-[#FFFDF9] px-5 py-3 text-sm font-bold text-[#1F5C4A] transition hover:bg-[#E5F0EC]"
                  >
                    <Play className="h-4 w-4" />
                    <span>پیش‌نمایش ۳۰ ثانیه‌ای</span>
                  </button>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-[#E7DCCB] pt-3 text-xs text-[#6C5E56]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#1F5C4A]" />
              <span>
                پرداخت کارت‌به‌کارت با تأیید سریع ادمین • پخش فقط به‌صورت آنلاین روی سایت و اپ (امکان دانلود یا ذخیره آفلاین بسته است)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Teaser Video (No Download Controls) */}
      {product.teaserVideoUrl ? (
        <section
          onContextMenu={(e) => e.preventDefault()}
          className="no-media-save rounded-[28px] border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm sm:p-6"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-story text-2xl text-[#1F5C4A]">ویدیوی معرفی بسته</h2>
            <span className="rounded-full bg-[#E5F0EC] px-3 py-1 text-xs font-bold text-[#1F5C4A]">
              پخش آنلاین • بدون امکان دانلود
            </span>
          </div>
          <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-[#E7DCCB] bg-[#2B2420]">
            <video
              src={product.teaserVideoUrl}
              poster={product.coverUrl}
              controls
              controlsList="nodownload noplaybackrate"
              disablePictureInPicture
              playsInline
              onContextMenu={(e) => e.preventDefault()}
              className="w-full"
            />
          </div>
        </section>
      ) : null}

      {/* Included Book PDF Notice for Ten Stories Pack */}
      {product.id === 'prod-ten-stories' ? (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FDF2DD] text-[#8E5608]">
              <BookOpenText className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-story text-xl text-[#1F5C4A]">
                کتاب متنی ۱۰ قصه (PDF) همراه همین بسته است
              </h2>
              <p className="mt-1 text-xs leading-6 text-[#6C5E56] sm:text-sm">
                علاوه بر ۱۰ قصه صوتی و ۱۰ فایل «سخنی با والدین»، نسخه متنی مصور قصه‌ها (فایل
                PDF) نیز پس از تهیه بسته به‌صورت مطالعه آنلاین بدون امکان دانلود در دسترس شما قرار
                می‌گیرد.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#E5F0EC] px-3.5 py-1.5 text-xs font-bold text-[#1F5C4A]">
            همراه بسته ده قصه
          </span>
        </section>
      ) : null}

      {/* Episode List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-story text-2xl text-[#1F5C4A]">
            فهرست قسمت‌های مجموعه ({toPersianDigits(product.episodes.length)} قسمت)
          </h2>
        </div>

        <div className="space-y-3">
          {product.episodes.map((ep) => {
            const canPlayFull = owned;
            const canPreview = !owned && ep.isPreview;

            return (
              <div
                key={ep.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-4 shadow-sm transition hover:border-[#1F5C4A]/40 hover:shadow-md"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <div
                    className={`flex h-12 min-w-[76px] shrink-0 items-center justify-center gap-1 rounded-2xl px-2.5 text-xs font-extrabold ${
                      canPlayFull || canPreview
                        ? 'bg-[#E5F0EC] text-[#1F5C4A]'
                        : 'bg-[#F4EBDD] text-[#6C5E56]'
                    }`}
                  >
                    {!(canPlayFull || canPreview) ? <Lock className="h-3.5 w-3.5 shrink-0" /> : null}
                    <span>قسمت {toPersianDigits(ep.sortOrder)}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#2B2420]">{ep.title}</h3>
                      {ep.isPreview && !owned ? (
                        <span className="rounded-full bg-[#FDF2DD] px-2.5 py-0.5 text-xs font-bold text-[#8E5608]">
                          پیش‌نمایش رایگان
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs leading-6 text-[#6C5E56]">
                      {ep.summary} • راوی/مدرس: {ep.narrator}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[#FBF6EE] px-2.5 py-1 text-xs font-bold text-[#6C5E56]">
                    <Clock className="h-3.5 w-3.5 text-[#E8A33D]" />
                    <span>{formatDurationClock(ep.durationSec)}</span>
                  </span>

                  {canPlayFull ? (
                    <Link
                      href={`/play/${ep.id}`}
                      onClick={() => playEpisode(ep.id)}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-[#1F5C4A] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#164437]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>پخش</span>
                    </Link>
                  ) : canPreview ? (
                    <button
                      type="button"
                      onClick={() => playEpisode(ep.id, { previewOnly: true })}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-[#E8A33D] px-4 py-2 text-sm font-bold text-[#2B2420] transition hover:bg-[#d8942e]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>پخش ۳۰ ثانیه</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleBuy}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 py-2 text-sm font-bold text-[#6C5E56] transition hover:border-[#E8A33D] hover:text-[#2B2420]"
                    >
                      <Lock className="h-4 w-4" />
                      <span>
                        {product.category === 'courses' ? 'قفل — خرید دوره' : 'قفل — خرید'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bundle Upsell Banner on Individual Story Pages */}
      {product.category === 'stories' && !owned ? (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-[#E8A33D] bg-[#FDF2DD]/75 p-5 shadow-sm">
          <div className="space-y-1">
            <span className="inline-block rounded-full bg-[#E8A33D] px-2.5 py-0.5 text-xs font-extrabold text-[#2B2420]">
              پیشنهاد ویژه • ۸۰٪ صرفه‌جویی
            </span>
            <h2 className="font-story text-xl text-[#1F5C4A]">
              دریافت هر ۱۰ قصه + کتاب PDF با ۱۰۰٬۰۰۰ تومان به‌جای ۵۰۰٬۰۰۰ تومان
            </h2>
            <p className="text-xs leading-6 text-[#6C5E56]">
              با خرید «بسته کامل ده قصه از گوشه گوشه دنیا»، هر ۱۰ قصه جداگانه، هر ۱۰ فایل سخنی با
              والدین و کتاب متنی PDF همزمان برایتان فعال می‌شود.
            </p>
          </div>
          <Link
            href="/p/ten-stories-around-the-world"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#1F5C4A] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#164437]"
          >
            <span>مشاهده بسته کامل (۱۰۰٬۰۰۰ تومان)</span>
          </Link>
        </section>
      ) : null}
    </div>
  );
}
