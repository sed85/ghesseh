'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Filter, FolderKanban, RotateCcw, Search, SlidersHorizontal, Tag } from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { ProductCard } from '@/components/ProductCard';
import { EmptyStateCard } from '@/components/PageStateViews';
import { EDUCATIONAL_TOPICS, PRODUCT_CATEGORIES } from '@/lib/mockData';
import { toPersianDigits } from '@/lib/format';
import type { ProductCategory } from '@/types/domain';

type CategoryFilter = 'all' | ProductCategory;
type AgeFilter = 'all' | '2-6' | '3-7' | '5-10';
type SortOption = 'popular' | 'price_asc' | 'price_desc';

function ShopContent() {
  const { products } = usePrototype();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState('');
  const [categoryOverride, setCategoryOverride] = useState<CategoryFilter | null>(null);
  const [topicOverride, setTopicOverride] = useState<string | null>(null);
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('all');
  const [onlyFree, setOnlyFree] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const urlCat = searchParams.get('category');
  const urlTopic = searchParams.get('topic');
  const categoryFilter: CategoryFilter =
    categoryOverride ??
    (urlCat === 'stories' || urlCat === 'bundle' || urlCat === 'courses' ? urlCat : 'all');
  const topicFilter = topicOverride ?? urlTopic ?? 'all';
  const setCategoryFilter = (val: CategoryFilter) => setCategoryOverride(val);
  const setTopicFilter = (val: string) => setTopicOverride(val);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    categoryFilter !== 'all' ||
    topicFilter !== 'all' ||
    ageFilter !== 'all' ||
    onlyFree;

  const filtered = useMemo(() => {
    const q = query.trim();
    const list = products.filter((p) => {
      if (
        q &&
        !p.title.includes(q) &&
        !p.subtitle.includes(q) &&
        !p.topic.includes(q) &&
        !p.tags.some((t) => t.includes(q))
      ) {
        return false;
      }
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (topicFilter !== 'all' && p.topic !== topicFilter) return false;
      if (onlyFree && !p.isFree) return false;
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
  }, [ageFilter, categoryFilter, onlyFree, products, query, sortBy, topicFilter]);

  const resetFilters = () => {
    setQuery('');
    setCategoryOverride('all');
    setTopicOverride('all');
    setAgeFilter('all');
    setOnlyFree(false);
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-story text-3xl text-[#1F5C4A]">فروشگاه قصه‌ها و دوره‌ها</h1>
          <p className="mt-1 text-sm text-[#6C5E56]">
            {toPersianDigits(filtered.length)} از {toPersianDigits(products.length)} عنوان با
            پوستر اختصاصی و پخش آنلاین بدون دانلود
          </p>
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-[#E7DCCB] bg-[#FFFDF9] px-4 py-2 text-xs font-bold text-[#1F5C4A] transition hover:bg-[#F4EBDD]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>پاک کردن فیلترها</span>
          </button>
        ) : null}
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6C5E56]">
          <FolderKanban className="h-4 w-4 text-[#1F5C4A]" />
          <span>دسته‌بندی:</span>
        </span>
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`min-h-[44px] rounded-2xl px-4 py-2 text-sm font-bold transition ${
            categoryFilter === 'all'
              ? 'bg-[#1F5C4A] text-white shadow-sm'
              : 'border border-[#E7DCCB] bg-[#FFFDF9] text-[#2B2420] hover:bg-[#F4EBDD]'
          }`}
        >
          همه ({toPersianDigits(products.length)})
        </button>
        {PRODUCT_CATEGORIES.map((cat) => {
          const count = products.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`min-h-[44px] rounded-2xl px-4 py-2 text-sm font-bold transition ${
                categoryFilter === cat.id
                  ? 'bg-[#1F5C4A] text-white shadow-sm'
                  : 'border border-[#E7DCCB] bg-[#FFFDF9] text-[#2B2420] hover:bg-[#F4EBDD]'
              }`}
            >
              {cat.title} ({toPersianDigits(count)})
            </button>
          );
        })}
      </div>

      {/* Filters & Search Card */}
      <div className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C5E56]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در عنوان قصه، دوره، موضوع تربیتی..."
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

        {/* Educational Topics */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#F4EBDD] pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6C5E56]">
            <Tag className="h-3.5 w-3.5 text-[#1F5C4A]" />
            موضوع تربیتی:
          </span>
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-bold transition ${
              topicFilter === 'all'
                ? 'border-[#1F5C4A] bg-[#E5F0EC] text-[#1F5C4A]'
                : 'border-[#E7DCCB] bg-[#FFFDF9] text-[#6C5E56] hover:bg-[#F4EBDD]'
            }`}
          >
            همه موضوعات
          </button>
          {EDUCATIONAL_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setTopicFilter(topic)}
              className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-bold transition ${
                topicFilter === topic
                  ? 'border-[#1F5C4A] bg-[#E5F0EC] text-[#1F5C4A]'
                  : 'border-[#E7DCCB] bg-[#FFFDF9] text-[#6C5E56] hover:bg-[#F4EBDD]'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        {/* Age & Free Filter */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#F4EBDD] pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6C5E56]">
            <Filter className="h-3.5 w-3.5 text-[#E8A33D]" />
            رده سنی:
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
              className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-bold transition ${
                ageFilter === val
                  ? 'border-[#1F5C4A] bg-[#E5F0EC] text-[#1F5C4A]'
                  : 'border-[#E7DCCB] bg-[#FFFDF9] text-[#6C5E56] hover:bg-[#F4EBDD]'
              }`}
            >
              {label}
            </button>
          ))}

          <span className="mx-1 text-[#E7DCCB]">|</span>

          <button
            type="button"
            onClick={() => setOnlyFree((prev) => !prev)}
            className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-bold transition ${
              onlyFree
                ? 'border-[#E8A33D] bg-[#FDF2DD] text-[#8E5608]'
                : 'border-[#E7DCCB] bg-[#FFFDF9] text-[#6C5E56] hover:bg-[#F4EBDD]'
            }`}
          >
            فقط رایگان‌ها
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <EmptyStateCard
          title="محصولی با این فیلتر پیدا نشد"
          description="فیلترهای دسته‌بندی یا موضوع را تغییر دهید تا تمام قصه‌ها و دوره‌ها نمایش داده شوند."
          ctaLabel="نمایش همه محصولات"
          onAction={resetFilters}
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

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1200px] px-4 py-10 text-sm text-[#6C5E56]">در حال بارگذاری فروشگاه...</div>}>
      <ShopContent />
    </Suspense>
  );
}
