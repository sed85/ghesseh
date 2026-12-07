'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Clock, Headphones, Play, Sparkles } from 'lucide-react';
import { formatDurationHuman, formatToman, toPersianDigits } from '@/lib/format';
import { usePrototype } from '@/context/PrototypeContext';
import type { Product, ProductCategory } from '@/types/domain';

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  stories: 'قصه صوتی',
  bundle: 'بسته کامل + PDF',
  courses: 'دوره آموزشی',
};

export function ProductCard({ product }: { product: Product }) {
  const { hasAccessToProduct, playEpisode } = usePrototype();
  const owned = hasAccessToProduct(product.id);
  const totalSec = product.episodes.reduce((sum, ep) => sum + ep.durationSec, 0);
  const firstEpisode = product.episodes[0];
  const playableEpisode =
    product.episodes.find((ep) => Boolean(ep.audioUrl)) ?? firstEpisode;

  const unitLabel =
    product.type === 'single_audio'
      ? 'قصه + سخنی با والدین'
      : product.type === 'bundle'
        ? '۱۰ قصه + ۱۰ فایل والدین + PDF'
        : `${toPersianDigits(product.episodes.length)} قسمت آموزشی`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-3.5 shadow-[0_6px_24px_rgba(43,36,32,0.05)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(31,92,74,0.12)]">
      <Link href={`/p/${product.slug}`} className="relative block aspect-video overflow-hidden rounded-2xl bg-[#F4EBDD]">
        <Image
          src={product.coverUrl}
          alt={product.title}
          width={800}
          height={450}
          sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 370px"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#FFFDF9]/92 px-2.5 py-1 text-[11px] font-bold text-[#2B2420] backdrop-blur-sm">
            {CATEGORY_LABELS[product.category]}
          </span>
          {product.isFree ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1F5C4A] px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              <span>هدیه رایگان</span>
            </span>
          ) : owned ? (
            <span className="rounded-full bg-[#1F5C4A] px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              در کتابخانه شما
            </span>
          ) : product.compareAtPriceRial ? (
            <span className="rounded-full bg-[#E8A33D] px-2.5 py-1 text-xs font-bold text-[#2B2420] shadow-sm">
              ۸۰٪ صرفه‌جویی
            </span>
          ) : (
            <span className="rounded-full bg-[#FFFDF9]/92 px-2.5 py-1 text-[11px] font-bold text-[#6C5E56] backdrop-blur-sm">
              {toPersianDigits(product.ageFrom)} تا {toPersianDigits(product.ageTo)} سال
            </span>
          )}
        </div>
      </Link>

      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="mb-1 flex items-center gap-1.5">
          <span className="rounded-lg bg-[#E5F0EC] px-2 py-0.5 text-[11px] font-bold text-[#1F5C4A]">
            {product.topic}
          </span>
        </div>

        <Link href={`/p/${product.slug}`} className="block">
          <h3 className="font-story text-xl leading-snug text-[#2B2420] transition-colors group-hover:text-[#1F5C4A]">
            {product.title}
          </h3>
        </Link>
        <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#6C5E56]">{product.subtitle}</p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-[#6C5E56]">
          <span className="inline-flex items-center gap-1">
            <Headphones className="h-3.5 w-3.5 text-[#1F5C4A]" />
            {unitLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#E8A33D]" />
            {formatDurationHuman(totalSec)}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F4EBDD] pt-3 mt-4">
          <div className="flex flex-col">
            {product.compareAtPriceRial && !product.isFree && !owned ? (
              <span className="text-xs text-[#6C5E56] line-through">
                {formatToman(product.compareAtPriceRial)}
              </span>
            ) : null}
            <span className="text-sm font-extrabold text-[#1F5C4A]">
              {owned && !product.isFree ? 'قابل پخش' : formatToman(product.priceRial)}
            </span>
          </div>

          {owned && playableEpisode ? (
            <button
              type="button"
              onClick={() => playEpisode(playableEpisode.id)}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-[#1F5C4A] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#164437]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>شنیدن</span>
            </button>
          ) : (
            <Link
              href={`/p/${product.slug}`}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-[#E8A33D] px-4 py-2 text-sm font-bold text-[#2B2420] shadow-sm transition hover:bg-[#d8942e]"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{product.isFree ? 'شنیدن رایگان' : 'مشاهده و پیش‌نمایش'}</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
