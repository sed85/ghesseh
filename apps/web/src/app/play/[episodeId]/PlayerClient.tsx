'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  Clock3,
  Lock,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Shield,
  SkipBack,
  SkipForward,
  WifiOff,
} from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { EmptyStateCard } from '@/components/PageStateViews';
import { formatDurationClock, toPersianDigits } from '@/lib/format';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];
const SLEEP_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: 'خاموش' },
  { value: 10, label: '۱۰ دقیقه' },
  { value: 20, label: '۲۰ دقیقه' },
  { value: 30, label: '۳۰ دقیقه' },
  { value: -1, label: 'پایان قصه' },
];

export default function AudioPlayerPage() {
  const params = useParams<{ episodeId: string }>();
  const router = useRouter();
  const {
    products,
    hasAccessToProduct,
    isOnline,
    playback,
    playEpisode,
    togglePlay,
    seekTo,
    seekBy,
    setPlaybackRate,
    setSleepTimer,
    progressMap,
  } = usePrototype();

  let targetProduct = null;
  let targetEpisode = null;
  for (const p of products) {
    const found = p.episodes.find((ep) => ep.id === params.episodeId);
    if (found) {
      targetProduct = p;
      targetEpisode = found;
      break;
    }
  }

  useEffect(() => {
    if (!targetEpisode || !targetProduct) return;
    if (playback.episodeId !== targetEpisode.id) {
      const owned = hasAccessToProduct(targetProduct.id);
      if (owned || targetEpisode.isPreview) {
        playEpisode(targetEpisode.id, { previewOnly: !owned });
      }
    }
  }, [hasAccessToProduct, playEpisode, playback.episodeId, targetEpisode, targetProduct]);

  if (!targetEpisode || !targetProduct) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyStateCard
          title="قصه موردنظر پیدا نشد"
          description="می‌توانید از کتابخانه یا فروشگاه قصه دیگری را انتخاب کنید."
          ctaLabel="بازگشت به کتابخانه"
          ctaHref="/library"
        />
      </div>
    );
  }

  const owned = hasAccessToProduct(targetProduct.id);
  const canPlay = owned || targetEpisode.isPreview;

  if (!canPlay) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyStateCard
          title="این قسمت قفل است"
          description={`برای شنیدن «${targetEpisode.title}» لازم است ابتدا «${targetProduct.title}» را تهیه کنید.`}
          ctaLabel="مشاهده صفحه محصول"
          ctaHref={`/p/${targetProduct.slug}`}
        />
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl items-center px-4 py-12">
        <div className="w-full rounded-[28px] border border-[#E7DCCB] bg-[#FFFDF9] p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
            <WifiOff className="h-8 w-8" />
          </div>
          <h1 className="font-story mt-4 text-2xl text-[#1F5C4A]">
            پخش قصه فقط به‌صورت آنلاین امکان‌پذیر است
          </h1>
          <p className="mt-2 text-sm leading-7 text-[#6C5E56]">
            برای حفاظت از محتوای آموزشی، امکان دانلود یا پخش آفلاین قصه‌ها وجود ندارد. لطفاً
            اتصال اینترنت خود را برقرار کنید و دوباره پخش را بزنید.
          </p>
          <button
            type="button"
            onClick={() => router.back()}
            className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#1F5C4A] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#164437]"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت</span>
          </button>
        </div>
      </div>
    );
  }

  const currentIdx = targetProduct.episodes.findIndex((e) => e.id === targetEpisode.id);
  const prevEpisode = currentIdx > 0 ? targetProduct.episodes[currentIdx - 1] : null;
  const nextEpisode =
    currentIdx >= 0 && currentIdx < targetProduct.episodes.length - 1
      ? targetProduct.episodes[currentIdx + 1]
      : null;

  const isPreview = !owned && targetEpisode.isPreview;
  const maxSec = isPreview ? Math.min(30, targetEpisode.durationSec) : targetEpisode.durationSec;
  const isCurrentActive = playback.episodeId === targetEpisode.id;
  const position = isCurrentActive
    ? playback.positionSec
    : progressMap[targetEpisode.id]?.positionSec ?? 0;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="no-media-save min-h-screen bg-gradient-to-b from-[#1F5C4A] via-[#194A3B] to-[#12362B] px-4 py-6 text-[#FBF6EE]"
    >
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت</span>
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FCE8C2]">
            <Shield className="h-3.5 w-3.5 text-[#E8A33D]" />
            <span>پخش آنلاین امن • بدون امکان دانلود</span>
          </span>
        </div>

        {/* Cover & Title */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`relative aspect-video w-full max-w-[420px] overflow-hidden rounded-[28px] border-4 border-[#E8A33D]/70 bg-[#F4EBDD] shadow-2xl transition-transform duration-500 ${
              playback.isPlaying && isCurrentActive ? 'scale-[1.02]' : ''
            }`}
          >
            <Image
              src={targetProduct.coverUrl}
              alt={targetProduct.title}
              width={800}
              height={450}
              sizes="(max-width: 640px) 92vw, 420px"
              priority
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>

          <Link
            href={`/p/${targetProduct.slug}`}
            className="mt-5 text-sm font-bold text-[#E8A33D] hover:underline"
          >
            {targetProduct.title}
          </Link>
          <h1 className="font-story mt-1 text-3xl text-white sm:text-4xl">{targetEpisode.title}</h1>
          <p className="mt-1 text-sm text-white/75">
            راوی: {targetEpisode.narrator}
            {isPreview ? ' • حالت پیش‌نمایش ۳۰ ثانیه‌ای' : ''}
          </p>
          {targetEpisode.audioUrl ? (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-100">
              پخش آنلاین فایل صوتی اصلی
            </span>
          ) : targetEpisode.mediaNote ? (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#E8A33D]/25 px-3 py-1 text-xs font-bold text-[#FCE8C2]">
              {targetEpisode.mediaNote}
            </span>
          ) : null}
        </div>

        {/* Progress Scrubber */}
        <div className="rounded-3xl bg-white/10 p-5 backdrop-blur-md">
          <input
            type="range"
            min={0}
            max={maxSec}
            value={Math.min(position, maxSec)}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="نوار زمان قصه"
            className="story-slider w-full"
          />
          <div className="mt-2 flex items-center justify-between text-xs font-bold text-white/85">
            <span>{formatDurationClock(position)}</span>
            {playback.sleepRemainingSec ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8A33D]/25 px-2.5 py-0.5 text-[#FCE8C2]">
                <Moon className="h-3 w-3" />
                خواب: {formatDurationClock(playback.sleepRemainingSec)}
              </span>
            ) : null}
            <span>{formatDurationClock(maxSec)}</span>
          </div>

          {/* Primary Controls (76px Play/Pause button + 10s seek + prev/next) */}
          <div className="mt-5 flex items-center justify-center gap-3 sm:gap-5">
            <button
              type="button"
              disabled={!prevEpisode || (!owned && !prevEpisode.isPreview)}
              onClick={() => prevEpisode && router.push(`/play/${prevEpisode.id}`)}
              aria-label="قصه قبلی"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-35"
            >
              <SkipForward className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => seekBy(-10)}
              aria-label="۱۰ ثانیه عقب"
              className="flex h-12 w-12 flex-col items-center justify-center rounded-2xl bg-white/10 text-white transition hover:bg-white/20"
            >
              <RotateCw className="h-4 w-4" />
              <span className="text-[10px] font-bold">۱۰</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isCurrentActive) {
                  playEpisode(targetEpisode.id, { previewOnly: isPreview });
                } else {
                  togglePlay();
                }
              }}
              aria-label={playback.isPlaying && isCurrentActive ? 'توقف' : 'پخش'}
              className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#E8A33D] text-[#2B2420] shadow-xl transition hover:scale-105 hover:bg-[#f0ae4a]"
            >
              {playback.isPlaying && isCurrentActive ? (
                <Pause className="h-8 w-8 fill-current" />
              ) : (
                <Play className="h-8 w-8 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => seekBy(10)}
              aria-label="۱۰ ثانیه جلو"
              className="flex h-12 w-12 flex-col items-center justify-center rounded-2xl bg-white/10 text-white transition hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="text-[10px] font-bold">۱۰</span>
            </button>

            <button
              type="button"
              disabled={!nextEpisode || (!owned && !nextEpisode.isPreview)}
              onClick={() => nextEpisode && router.push(`/play/${nextEpisode.id}`)}
              aria-label="قصه بعدی"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-35"
            >
              <SkipBack className="h-5 w-5" />
            </button>
          </div>

          {/* Speed & Sleep Timer */}
          <div className="mt-6 grid gap-4 border-t border-white/15 pt-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-white/80">
                <Clock3 className="h-3.5 w-3.5 text-[#E8A33D]" />
                <span>سرعت پخش</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SPEED_OPTIONS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setPlaybackRate(rate)}
                    className={`min-h-[38px] rounded-xl px-3 py-1 text-xs font-bold transition ${
                      playback.playbackRate === rate
                        ? 'bg-[#E8A33D] text-[#2B2420]'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {toPersianDigits(rate)}x
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-white/80">
                <Moon className="h-3.5 w-3.5 text-[#E8A33D]" />
                <span>تایمر خواب</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SLEEP_OPTIONS.map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => setSleepTimer(opt.value)}
                    className={`min-h-[38px] rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                      playback.sleepTimerMin === opt.value
                        ? 'bg-[#E8A33D] text-[#2B2420]'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pack Playlist */}
        <div className="rounded-3xl bg-white/10 p-5 backdrop-blur-md">
          <h2 className="font-story text-xl text-white">
            {targetProduct.category === 'courses' ? 'لیست قسمت‌های این دوره' : 'لیست قصه‌های این پک'}
          </h2>
          <div className="mt-3 space-y-2">
            {targetProduct.episodes.map((ep) => {
              const locked = !owned && !ep.isPreview;
              const active = ep.id === targetEpisode.id;
              return (
                <button
                  key={ep.id}
                  type="button"
                  disabled={locked}
                  onClick={() => router.push(`/play/${ep.id}`)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-right transition ${
                    active
                      ? 'bg-[#E8A33D] text-[#2B2420]'
                      : locked
                        ? 'cursor-not-allowed bg-white/5 text-white/45'
                        : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {locked ? <Lock className="h-4 w-4 shrink-0" /> : <Play className="h-4 w-4 shrink-0" />}
                    <span className="truncate text-sm font-bold">
                      {toPersianDigits(ep.sortOrder)}. {ep.title}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-bold">
                    {formatDurationClock(ep.durationSec)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
