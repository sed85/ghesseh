'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Lock, Play, Sparkles, X } from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { EmptyStateCard } from '@/components/PageStateViews';
import { toLatinDigits, toPersianDigits } from '@/lib/format';

const CARD_THEMES = {
  turquoise: 'bg-[#DFF3EF] border-[#9ED8CE]',
  peach: 'bg-[#FCEAE2] border-[#F4C2AE]',
  lemon: 'bg-[#FCF3D4] border-[#EDD88C]',
};

export default function KidsModePage() {
  const router = useRouter();
  const { products, hasAccessToProduct, user, activeChildId, setActiveChildId, playEpisode, showToast } =
    usePrototype();

  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [answer, setAnswer] = useState('');
  const [mathSeed, setMathSeed] = useState(0);

  const challenge = useMemo(() => {
    const pairs = [
      [7, 8],
      [9, 6],
      [12, 5],
      [8, 6],
    ];
    const [a, b] = pairs[mathSeed % pairs.length];
    return { a, b, sum: a + b };
  }, [mathSeed]);

  const accessibleProducts = products.filter((p) => hasAccessToProduct(p.id));
  const activeChild =
    user.childProfiles.find((c) => c.id === activeChildId) ?? user.childProfiles[0];

  const handleExitAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(toLatinDigits(answer).trim());
    if (numeric === challenge.sum) {
      setExitModalOpen(false);
      setAnswer('');
      showToast('خروج از فضای کودک تأیید شد.', 'info');
      router.push('/library');
    } else {
      showToast('پاسخ صحیح نیست! لطفاً دوباره حساب کنید.', 'warning');
      setMathSeed((s) => s + 1);
      setAnswer('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FBF6EE] via-[#FDF8EF] to-[#F4EBDD] px-4 py-6 pb-24">
      <div className="mx-auto max-w-[1100px] space-y-6">
        {/* Kids Header — Zero Store/Price/Purchase Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-[#E7DCCB] bg-[#FFFDF9] p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF2DD] text-3xl shadow-inner">
              {activeChild?.avatarEmoji ?? '🦊'}
            </div>
            <div>
              <h1 className="font-story text-2xl text-[#1F5C4A] sm:text-3xl">
                سلام {activeChild?.name ?? 'قهرمان'} جان!
              </h1>
              <p className="text-xs font-medium text-[#6C5E56] sm:text-sm">
                روی تصویر هر قصه بزن تا با هم گوش بدیم
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user.childProfiles.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => setActiveChildId(child.id)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-sm font-bold transition ${
                  activeChildId === child.id
                    ? 'border-[#1F5C4A] bg-[#1F5C4A] text-white'
                    : 'border-[#E7DCCB] bg-[#FBF6EE] text-[#2B2420]'
                }`}
              >
                <span>{child.avatarEmoji}</span>
                <span>{child.name}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => setExitModalOpen(true)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#E7DCCB] bg-[#F4EBDD] px-4 py-2 text-xs font-bold text-[#6C5E56] transition hover:bg-[#e7dac5] sm:text-sm"
            >
              <Lock className="h-4 w-4" />
              <span>خروج والدین</span>
            </button>
          </div>
        </header>

        {/* Big Cheerful Story Cards — Only Accessible Stories, Zero Prices */}
        {accessibleProducts.length === 0 ? (
          <EmptyStateCard
            title="هنوز قصه‌ای اینجا نیست"
            description="از والدین عزیز بخواه یک قصه از کتابخانه برایت باز کنند."
            ctaLabel="خروج والدین"
            onAction={() => setExitModalOpen(true)}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {accessibleProducts.map((product) => {
              const firstEpisode = product.episodes[0];
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    if (firstEpisode) {
                      playEpisode(firstEpisode.id);
                      router.push(`/play/${firstEpisode.id}`);
                    }
                  }}
                  className={`group flex flex-col overflow-hidden rounded-[28px] border-2 p-4 text-right shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${CARD_THEMES[product.kidsCardColor]}`}
                >
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-white/70 shadow-inner">
                    <Image
                      src={product.coverUrl}
                      alt={product.title}
                      width={640}
                      height={360}
                      sizes="(max-width: 640px) 90vw, 480px"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute bottom-3 left-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#E8A33D] text-[#2B2420] shadow-lg transition group-hover:scale-110">
                      <Play className="h-6 w-6 fill-current" />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <h2 className="font-story text-2xl text-[#2B2420]">{product.title}</h2>
                    <Sparkles className="h-5 w-5 shrink-0 text-[#1F5C4A]" />
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#1F5C4A]">
                    {toPersianDigits(product.episodes.length)} قصه شنیدنی
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Parental Arithmetic Exit Gate */}
      {exitModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="تأیید والدین برای خروج"
        >
          <div className="animate-fade-up w-full max-w-sm rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-story text-2xl text-[#1F5C4A]">سؤال ویژه والدین</h2>
              <button
                type="button"
                onClick={() => setExitModalOpen(false)}
                aria-label="بستن"
                className="rounded-xl p-2 text-[#6C5E56] hover:bg-[#F4EBDD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#6C5E56]">
              برای خروج از فضای کودک و ورود به بخش والدین، حاصل جمع زیر را بنویسید:
            </p>

            <form onSubmit={handleExitAttempt} className="mt-5 space-y-4">
              <div className="rounded-2xl bg-[#F4EBDD] py-4 text-center font-story text-3xl text-[#2B2420]">
                {toPersianDigits(challenge.a)} + {toPersianDigits(challenge.b)} = ؟
              </div>
              <input
                type="text"
                inputMode="numeric"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="پاسخ را بنویسید..."
                autoFocus
                className="min-h-[52px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-center text-lg font-bold outline-none focus:border-[#1F5C4A]"
              />
              <button
                type="submit"
                className="min-h-[52px] w-full rounded-2xl bg-[#1F5C4A] text-base font-extrabold text-white transition hover:bg-[#164437]"
              >
                تأیید و خروج به بخش والدین
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
