import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="rounded-[28px] border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-sm sm:p-8">
        <h1 className="font-story text-3xl text-[#1F5C4A]">درباره آوای قصه</h1>
        <p className="mt-4 text-sm leading-8 text-[#2B2420] sm:text-base">
          «آوای قصه» یک خانه امن و شنیدنی برای کودکان و خانواده‌های فارسی‌زبان است. هدف ما
          تولید و ارائه پک‌های قصه صوتی با مضامین تربیتی، آرامش‌بخش و ریشه‌دار در فرهنگ ایرانی است
          تا کودکان بدون قرار گرفتن در معرض تبلیغات یا محتوای نامناسب، از شنیدن قصه‌های باکیفیت لذت
          ببرند.
        </p>
        <div className="mt-6">
          <Link
            href="/shop"
            className="inline-flex min-h-[48px] items-center rounded-2xl bg-[#1F5C4A] px-6 text-sm font-bold text-white"
          >
            مشاهده فروشگاه قصه‌ها
          </Link>
        </div>
      </div>
    </div>
  );
}
