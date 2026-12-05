'use client';

import { useMemo, useState } from 'react';
import { Filter, Search, SlidersHorizontal } from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { ProductCard } from '@/components/ProductCard';
import {
  EmptyStateCard,
  ErrorStateCard,
  OfflineNoticeBanner,
  StoryCardSkeleton,
} from '@/components/PageStateViews';
import { toPersianDigits } from '@/lib/format';

type AgeFilter = 'all' | '2-6' | '3-7' | '5-10';
type TypeFilter = 'all' | 'audio_pack' | 'free';
type SortOption = 'popular' | 'price_asc' | 'price_desc';
type PreviewViewState = 'ready' | 'loading' | 'empty' | 'error' | 'offline';

export default function ShopPage() {
  const { products } = usePrototype();
  const [query, setQuery] = useState('');
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [viewState, setViewState] = useState<PreviewViewState>('ready');

  const filtered = useMemo(() => {
    const q = query.trim();
    const list = products.filter((p) => {
      if (q && !p.title.includes(q) && !p.subtitle.includes(q) && !p.tags.some((t) => t.includes(q))) {
        return false;
      }
      if (typeFilter === 'audio_pack' && p.type !== 'audio_pack') return false;
      if (typeFilter === 'free' && !p.isFree) return false;
      if (ageFilter === '2-6' && p.ageFrom > 4) return false;
      if (ageFilter === '3-7' && (p.ageTo < 3 || p.ageFrom > 6)) return false;
      if (ageFilter === '5-10' && p.ageTo < 7) return false;
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.priceRial - b.priceRial);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.priceRial - a.priceRial);
    }
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [ageFilter, products, query, sortBy, typeFilter]);

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-story text-3xl text-[#1F5C4A]">فروشگاه قصه‌های صوتی</h1>
          <p className="mt-1 text-sm text-[#6C5E56]">
            {toPersianDigits(products.length)} محصول منتشرشده با دسترسی دائمی و پیش‌نمایش رایگان
          </p>
        </div>

        {/* UI State Preview Switcher for Prototype Verification */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E7DCCB] bg-[#FFFDF9] p-1.5 text-xs">
          <span className="px-2 font-bold text-[#6C5E56]">پیش‌نمایش وضعیت صفحه:</span>
          {(
            [
              ['ready', 'عادی'],
              ['loading', 'بارگذاری'],
              ['empty', 'خالی'],
              ['error', 'خطا'],
              ['offline', 'آفلاین'],
            ] as [PreviewViewState, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setViewState(key)}
              className={`rounded-xl px-2.5 py-1.5 font-bold transition ${
                viewState === key
                  ? 'bg-[#1F5C4A] text-white'
                  : 'text-[#6C5E56] hover:bg-[#F4EBDD]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {viewState === 'offline' ? <OfflineNoticeBanner /> : null}

      {/* Filters Bar */}
      <div className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C5E56]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در عنوان پک قصه، موضوع یا برچسب..."
              className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] pr-10 pl-4 text-sm text-[#2B2420] outline-none transition focus:border-[#1F5C4A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 md:col-span-6 md:justify-end">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C5E56]">
              <SlidersHorizontal className="h-4 w-4 text-[#1F5C4A]" />
              <span>مرتب‌سازی:</span>
            </div>
            {(
              [
                ['popular', 'پیشنهادی'],
                ['price_asc', 'ارزان‌ترین'],
                ['price_desc', 'گران‌ترین'],
              ] as [SortOption, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setSortBy(val)}
                className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  sortBy === val
                    ? 'bg-[#1F5C4A] text-white'
                    : 'bg-[#F4EBDD] text-[#2B2420] hover:bg-[#eadcc7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#F4EBDD] pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6C5E56]">
            <Filter className="h-3.5 w-3.5 text-[#E8A33D]" />
            رده سنی و نوع:
          </span>
          {(
            [
              ['all', 'همه رده‌های سنی'],
              ['2-6', '۲ تا ۶ سال'],
              ['3-7', '۳ تا ۷ سال'],
              ['5-10', '۵ تا ۱۰ سال'],
            ] as [AgeFilter, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setAgeFilter(val)}
              className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                ageFilter === val
                  ? 'border-[#1F5C4A] bg-[#E5F0EC] text-[#1F5C4A]'
                  : 'border-[#E7DCCB] bg-[#FFFDF9] text-[#6C5E56] hover:bg-[#F4EBDD]'
              }`}
            >
              {label}
            </button>
          ))}

          <span className="mx-1 text-[#E7DCCB]">|</span>

          {(
            [
              ['all', 'همه'],
              ['audio_pack', 'پک‌های صوتی'],
              ['free', 'فقط رایگان‌ها'],
            ] as [TypeFilter, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTypeFilter(val)}
              className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                typeFilter === val
                  ? 'border-[#E8A33D] bg-[#FDF2DD] text-[#8E5608]'
                  : 'border-[#E7DCCB] bg-[#FFFDF9] text-[#6C5E56] hover:bg-[#F4EBDD]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area by State */}
      {viewState === 'loading' ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <StoryCardSkeleton key={i} />
          ))}
        </div>
      ) : viewState === 'error' ? (
        <ErrorStateCard onRetry={() => setViewState('ready')} />
      ) : viewState === 'empty' || filtered.length === 0 ? (
        <EmptyStateCard
          title="قصه‌ای با این فیلتر پیدا نشد"
          description="فیلترهای جستجو یا رده سنی را تغییر دهید تا تمام پک‌های قصه صوتی نمایش داده شوند."
          ctaLabel="نمایش همه قصه‌ها"
          onAction={() => {
            setQuery('');
            setAgeFilter('all');
            setTypeFilter('all');
            setViewState('ready');
          }}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
