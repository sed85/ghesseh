'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  GraduationCap,
  Headphones,
  MessageCircle,
  Package,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { ProductCard } from '@/components/ProductCard';
import {
  EDUCATIONAL_TOPICS,
  MOCK_FUTURE_TEASERS,
  PRODUCT_CATEGORIES,
} from '@/lib/mockData';
import { formatDurationClock, formatToman, toPersianDigits } from '@/lib/format';
import { withBasePath } from '@/lib/serverConfig';

const HERO_SLIDES = [
  {
    badge: 'بسته ده قصه از گوشه گوشه دنیا • آقای قصه‌گو',
    title: '۱۰ قصه صوتی تربیتی همراه با سوالات و راهنمای والدین',
    desc: 'مجموعه کامل طه رئیسیان (@rahaakids) بدون تبلیغات و با پخش آنلاین امن؛ شامل ۱۰ قصه شنیدنی، ۱۰ فایل سخنی با والدین و فایل متنی.',
    ctaLabel: 'مشاهده بسته ده قصه (۱۰۰٬۰۰۰ تومان)',
    ctaHref: '/p/ten-stories-around-the-world',
    image: withBasePath('/media/cover-ten-stories.webp'),
  },
  {
    badge: 'دوره آموزشی والدین و مربیان',
    title: 'دوره آموزش قصه‌گویی: چرا و چگونه قصه بگوییم؟',
    desc: '۷ قسمت آموزشی کوتاه و کاربردی با تدریس طه رئیسیان درباره اصول انتخاب قصه، لحن روایت و ارتباط عمیق با کودک.',
    ctaLabel: 'مشاهده دوره قصه‌گویی (۵۰٬۰۰۰ تومان)',
    ctaHref: '/p/why-and-how-storytelling-course',
    image: withBasePath('/media/posters/poster-course.svg'),
  },
  {
    badge: 'فضای امن کودک بدون قیمت و دکمه خرید',
    title: 'پخش آنلاین مطمئن در فضای اختصاصی کودکانه',
    desc: 'کودک بدون تبلیغ و بدون خروج تصادفی قصه‌های خود را گوش می‌دهد و پیشرفت شنیداری هر قسمت ذخیره می‌شود.',
    ctaLabel: 'ورود به فضای کودک',
    ctaHref: '/kids',
    image: withBasePath('/images/cover-pomegranate.webp'),
  },
];

export default function HomePage() {
  const { role, products, ownedProductIds, progressMap, playEpisode, bankSettings } = usePrototype();
  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedTopic, setSelectedTopic] = useState<string>('all');

  const slide = HERO_SLIDES[slideIdx];
  const singleStories = products.filter((p) => p.category === 'stories');
  const filteredStories =
    selectedTopic === 'all'
      ? singleStories
      : singleStories.filter((p) => p.topic === selectedTopic);
  const bundleProduct = products.find((p) => p.category === 'bundle');
  const courseProducts = products.filter((p) => p.category === 'courses');
  const freeStories = products.filter((p) => p.isFree);

  // Build continue listening items for authenticated users
  const continueItems =
    role === 'guest'
      ? []
      : Object.values(progressMap)
          .filter((item) => ownedProductIds.includes(item.productId) && !item.completed)
          .map((item) => {
            const product = products.find((p) => p.id === item.productId);
            const episode = product?.episodes.find((e) => e.id === item.episodeId);
            return product && episode ? { item, product, episode } : null;
          })
          .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-6 sm:py-8">
      {/* Hero Banner Carousel (Max 3 slides per spec) */}
      <section className="animate-fade-up relative overflow-hidden rounded-[28px] border border-[#E7DCCB] bg-gradient-to-bl from-[#1F5C4A] via-[#1C5242] to-[#143D31] p-6 text-[#FBF6EE] shadow-lg sm:p-10">
        <div className="grid items-center gap-8 md:grid-cols-12">
          <div className="space-y-4 md:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-[#FCE8C2] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#E8A33D]" />
              <span>{slide.badge}</span>
            </span>

            <h1 className="font-story text-3xl leading-snug text-white sm:text-4xl lg:text-[42px]">
              {slide.title}
            </h1>
            <p className="max-w-xl text-sm leading-7 text-white/85 sm:text-base">{slide.desc}</p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={slide.ctaHref}
                className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl bg-[#E8A33D] px-6 py-3 text-base font-extrabold text-[#2B2420] shadow-md transition hover:bg-[#f0ae4a]"
              >
                <span>{slide.ctaLabel}</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href={freeStories[0] ? `/p/${freeStories[0].slug}` : '/p/why-and-how-storytelling-course'}
                className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{freeStories[0] ? 'شنیدن اثر رایگان' : 'پیش‌نمایش دوره قصه‌گویی'}</span>
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center md:col-span-5">
            <div className="relative aspect-video w-full max-w-[460px] overflow-hidden rounded-3xl border-4 border-[#E8A33D]/60 bg-[#FBF6EE] shadow-2xl">
              <Image
                src={slide.image}
                alt={slide.title}
                width={800}
                height={450}
                sizes="(max-width: 768px) 92vw, 460px"
                priority
                fetchPriority="high"
                className="h-full w-full object-contain transition-all duration-500"
              />
            </div>
            <div className="animate-float-gentle absolute -top-3 -left-1 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#E8A33D] bg-[#FBF6EE] shadow-lg sm:left-1">
              <Image
                src={withBasePath('/images/narrator-owl.webp')}
                alt="راوی قصه"
                width={128}
                height={128}
                sizes="64px"
                priority
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Slide controls */}
        <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
          <div className="flex items-center gap-2">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                aria-label={`اسلاید ${toPersianDigits(idx + 1)}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === slideIdx ? 'w-8 bg-[#E8A33D]' : 'w-2.5 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="اسلاید قبلی"
              onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="اسلاید بعدی"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Quick 3-Step Family Experience Strip */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-4 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E5F0EC] text-sm font-extrabold text-[#1F5C4A]">
              ۱
            </span>
            <h2 className="text-sm font-extrabold text-[#2B2420]">پیش‌نمایش ۳۰ ثانیه‌ای بشنوید</h2>
          </div>
          <p className="mt-2 text-xs leading-6 text-[#6C5E56]">
            قبل از خرید هر مجموعه، صدای راوی و فضای قصه را رایگان امتحان کنید.
          </p>
        </div>

        <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-4 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF2DD] text-sm font-extrabold text-[#8E5608]">
              ۲
            </span>
            <h2 className="text-sm font-extrabold text-[#2B2420]">خرید آسان و دریافت دائمی</h2>
          </div>
          <p className="mt-2 text-xs leading-6 text-[#6C5E56]">
            با یک کارت‌به‌کارت ساده و ارسال تصویر فیش، مجموعه برای همیشه به کتابخانه شما اضافه می‌شود.
          </p>
        </div>

        <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-4 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E5F0EC] text-sm font-extrabold text-[#1F5C4A]">
              ۳
            </span>
            <h2 className="text-sm font-extrabold text-[#2B2420]">پخش در فضای امن کودکانه</h2>
          </div>
          <p className="mt-2 text-xs leading-6 text-[#6C5E56]">
            بدون تبلیغ و دکمه خرید؛ مناسب زمان خواب، بازی آرام و سفرهای خانوادگی.
          </p>
        </div>
      </section>

      {/* Continue Listening Row */}
      {continueItems.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-story text-2xl text-[#1F5C4A]">ادامه گوش دادن</h2>
            <Link href="/library" className="text-sm font-bold text-[#1F5C4A] hover:underline">
              همه قصه‌های من
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {continueItems.map(({ item, product, episode }) => {
              const pct = Math.min(100, Math.round((item.positionSec / episode.durationSec) * 100));
              return (
                <div
                  key={episode.id}
                  className="flex items-center gap-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-3.5 shadow-sm transition hover:shadow-md"
                >
                  <Image
                    src={product.coverUrl}
                    alt={product.title}
                    width={256}
                    height={144}
                    sizes="128px"
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-32 shrink-0 rounded-2xl bg-[#F4EBDD] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-[#E8A33D]">{product.title}</span>
                    <h3 className="truncate text-base font-bold text-[#2B2420]">{episode.title}</h3>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F4EBDD]">
                        <div className="h-full rounded-full bg-[#1F5C4A]" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-medium text-[#6C5E56]">
                        {formatDurationClock(item.positionSec)}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/play/${episode.id}`}
                    onClick={() => playEpisode(episode.id)}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1F5C4A] text-white shadow-sm transition hover:bg-[#164437]"
                    aria-label={`ادامه پخش ${episode.title}`}
                  >
                    <Play className="h-5 w-5 fill-current" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Categories Directory */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-6 w-6 text-[#1F5C4A]" />
            <h2 className="font-story text-2xl text-[#1F5C4A] sm:text-3xl">دسته‌بندی‌های فروشگاه</h2>
          </div>
          <Link href="/shop" className="text-sm font-bold text-[#1F5C4A] hover:underline">
            مشاهده همه محصولات ({toPersianDigits(products.length)})
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {PRODUCT_CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const href =
              cat.id === 'bundle'
                ? '/p/ten-stories-around-the-world'
                : `/shop?category=${cat.id}`;
            const Icon =
              cat.id === 'stories'
                ? Headphones
                : cat.id === 'bundle'
                  ? Package
                  : GraduationCap;
            const accent =
              cat.id === 'bundle'
                ? 'border-[#E8A33D] bg-[#FDF2DD]/75'
                : 'border-[#E7DCCB] bg-[#FFFDF9]';

            return (
              <Link
                key={cat.id}
                href={href}
                className={`group flex flex-col justify-between rounded-3xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${accent}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1F5C4A] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#1F5C4A] ring-1 ring-[#E7DCCB]">
                      {cat.badge}
                    </span>
                  </div>
                  <h3 className="font-story mt-3.5 text-xl text-[#2B2420] group-hover:text-[#1F5C4A]">
                    {cat.title}
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-[#6C5E56]">{cat.subtitle}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E7DCCB]/70 pt-3 text-xs font-bold text-[#1F5C4A]">
                  <span>{toPersianDigits(count)} عنوان موجود</span>
                  <span className="inline-flex items-center gap-1">
                    <span>مشاهده دسته</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Story Packs Grid -> 10 Individual Stories with Dedicated Posters */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-story text-2xl text-[#1F5C4A] sm:text-3xl">
              قصه‌های صوتی کودکانه (هر قصه ۵۰٬۰۰۰ تومان)
            </h2>
            <p className="mt-1 text-sm text-[#6C5E56]">
              هر قصه دارای پوستر اختصاصی، فایل کامل داستان و بخش «سخنی با والدین و سوالات» است
            </p>
          </div>
          <Link
            href="/shop?category=stories"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-2xl border border-[#E7DCCB] bg-[#FFFDF9] px-4 py-2 text-sm font-bold text-[#1F5C4A] transition hover:bg-[#F4EBDD]"
          >
            <span>همه قصه‌ها</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        {/* Topic Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTopic('all')}
            className={`min-h-[38px] rounded-full border px-4 py-1 text-xs font-bold transition ${
              selectedTopic === 'all'
                ? 'border-[#1F5C4A] bg-[#1F5C4A] text-white'
                : 'border-[#E7DCCB] bg-[#FFFDF9] text-[#6C5E56] hover:bg-[#F4EBDD]'
            }`}
          >
            همه قصه‌ها ({toPersianDigits(singleStories.length)})
          </button>
          {EDUCATIONAL_TOPICS.filter((t) => t !== 'آموزش قصه‌گویی').map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedTopic(topic)}
              className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                selectedTopic === topic
                  ? 'border-[#1F5C4A] bg-[#E5F0EC] text-[#1F5C4A]'
                  : 'border-[#E7DCCB] bg-[#FFFDF9] text-[#6C5E56] hover:bg-[#F4EBDD]'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStories.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Featured Economic Bundle Card */}
      {bundleProduct ? (
        <section className="overflow-hidden rounded-[28px] border-2 border-[#E8A33D] bg-gradient-to-bl from-[#FFFDF9] via-[#FDF6E7] to-[#FDF2DD] p-6 shadow-md sm:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="aspect-video overflow-hidden rounded-3xl border border-[#E7DCCB] bg-[#F4EBDD] shadow-sm">
                <Image
                  src={bundleProduct.coverUrl}
                  alt={bundleProduct.title}
                  width={800}
                  height={450}
                  sizes="(max-width: 1024px) 92vw, 480px"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
            <div className="space-y-3 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8A33D] px-3 py-1 text-xs font-extrabold text-[#2B2420]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>پیشنهاد اقتصادی • ۸۰٪ صرفه‌جویی</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E5F0EC] px-3 py-1 text-xs font-bold text-[#1F5C4A]">
                  <BookOpenText className="h-3.5 w-3.5" />
                  <span>شامل فایل کتاب PDF</span>
                </span>
              </div>

              <h2 className="font-story text-2xl text-[#1F5C4A] sm:text-3xl">
                {bundleProduct.title}
              </h2>
              <p className="text-sm leading-7 text-[#6C5E56]">{bundleProduct.summary}</p>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E7DCCB] pt-4">
                <div>
                  <span className="block text-xs text-[#6C5E56] line-through">
                    {formatToman(bundleProduct.compareAtPriceRial ?? 5_000_000)} (مجموع خرید تکی)
                  </span>
                  <span className="text-2xl font-extrabold text-[#1F5C4A]">
                    {formatToman(bundleProduct.priceRial)}
                  </span>
                </div>

                <Link
                  href={`/p/${bundleProduct.slug}`}
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#1F5C4A] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#164437]"
                >
                  <span>مشاهده بسته کامل و تیزر</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Free Courses Row */}
      {courseProducts.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-story text-2xl text-[#1F5C4A] sm:text-3xl">
                دوره‌های آموزشی والدین و مربیان
              </h2>
              <p className="mt-1 text-sm text-[#6C5E56]">
                آموزش کاربردی اصول قصه‌گویی اثرگذار برای والدین و مربیان کودک
              </p>
            </div>
            <Link
              href="/shop?category=courses"
              className="text-sm font-bold text-[#1F5C4A] hover:underline"
            >
              همه دوره‌ها
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courseProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Future Courses / Books Teaser */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-story text-2xl text-[#2B2420]">دوره‌ها و کتاب‌های در راه</h2>
            <p className="mt-1 text-sm text-[#6C5E56]">
              به‌زودی دوره‌های تربیتی والدین و کتاب‌های مصور کودکانه نیز به مجموعه اضافه می‌شوند
            </p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {MOCK_FUTURE_TEASERS.map((teaser) => (
            <div
              key={teaser.id}
              className="flex items-center gap-4 rounded-3xl border border-dashed border-[#D6C7B2] bg-[#FFFDF9]/80 p-4"
            >
              <Image
                src={teaser.coverUrl}
                alt={teaser.title}
                width={256}
                height={144}
                sizes="128px"
                loading="lazy"
                decoding="async"
                className="aspect-video w-32 shrink-0 rounded-2xl object-cover opacity-95"
              />
              <div className="min-w-0 flex-1">
                <span className="inline-block rounded-full bg-[#FDF2DD] px-2.5 py-0.5 text-xs font-bold text-[#8E5608]">
                  {teaser.badge}
                </span>
                <h3 className="mt-1.5 text-base font-bold text-[#2B2420]">{teaser.title}</h3>
                <p className="mt-1 text-xs leading-6 text-[#6C5E56]">{teaser.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Creator Bio & Messenger Channels */}
      <section className="rounded-[28px] border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-sm sm:p-8">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="flex items-center gap-4 md:col-span-7">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-3xl border-2 border-[#E7DCCB] bg-[#FBF6EE]">
              <Image
                src={withBasePath('/images/narrator-owl.webp')}
                alt="معرفی مؤسسه آوای قصه"
                width={160}
                height={160}
                sizes="80px"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F5C4A]">
                <ShieldCheck className="h-4 w-4" />
                <span>همراه خانواده‌های دوره‌های حضوری و آنلاین</span>
              </span>
              <h2 className="font-story mt-1 text-2xl text-[#2B2420]">
                چرا خانواده‌ها «آوای قصه» را انتخاب می‌کنند؟
              </h2>
              <p className="mt-1.5 text-sm leading-7 text-[#6C5E56]">
                تمامی قصه‌ها زیر نظر مربیان کودک تولید شده، با میزبانی داخلی و پخش رمزگذاری‌شده ارائه
                می‌شوند تا حتی در شرایط محدودیت اینترنت بین‌الملل همیشه در دسترس باشند.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 md:col-span-5">
            <a
              href={bankSettings.eitaaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#E8A33D] px-5 py-2.5 text-sm font-bold text-[#2B2420] shadow-sm transition hover:bg-[#d8942e]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>کانال ایتا</span>
            </a>
            <a
              href={bankSettings.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-5 py-2.5 text-sm font-bold text-[#1F5C4A] transition hover:bg-[#F4EBDD]"
            >
              <Send className="h-4 w-4" />
              <span>کانال تلگرام</span>
            </a>
            <Link
              href="/shop"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#1F5C4A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#164437]"
            >
              <Headphones className="h-4 w-4" />
              <span>شروع انتخاب قصه</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
