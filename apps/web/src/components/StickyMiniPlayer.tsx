'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Pause, Play, X } from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { formatDurationClock } from '@/lib/format';

export function StickyMiniPlayer() {
  const pathname = usePathname();
  const { playback, currentEpisode, currentProduct, togglePlay, stopPlayback } = usePrototype();

  if (!currentEpisode || !currentProduct) return null;
  if (pathname.startsWith('/play/')) return null;

  const maxSec = playback.isPreviewOnly
    ? Math.min(30, currentEpisode.durationSec)
    : currentEpisode.durationSec;
  const pct = maxSec > 0 ? Math.min(100, Math.round((playback.positionSec / maxSec) * 100)) : 0;

  const bottomOffset = pathname.startsWith('/kids') ? 'bottom-4' : 'bottom-[82px] md:bottom-5';

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={`no-media-save fixed inset-x-3 z-40 mx-auto max-w-xl ${bottomOffset} animate-fade-up`}
      role="region"
      aria-label="مینی‌پلیر فعال"
    >
      <div className="overflow-hidden rounded-2xl border border-[#1F5C4A]/20 bg-[#1F5C4A] text-white shadow-xl">
        <div className="h-1 w-full bg-white/20">
          <div
            className="h-full bg-[#E8A33D] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center gap-3 px-3.5 py-2.5">
          <Link href={`/play/${currentEpisode.id}`} className="flex min-w-0 flex-1 items-center gap-3">
            <Image
              src={currentProduct.coverUrl}
              alt={currentProduct.title}
              width={88}
              height={88}
              sizes="44px"
              className="h-11 w-11 shrink-0 rounded-xl object-cover ring-2 ring-white/25"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {currentEpisode.title}
                {playback.isPreviewOnly ? ' (پیش‌نمایش ۳۰ ثانیه‌ای)' : ''}
              </p>
              <p className="truncate text-xs text-white/80">
                {currentProduct.title} • {formatDurationClock(playback.positionSec)} /{' '}
                {formatDurationClock(maxSec)}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={playback.isPlaying ? 'توقف پخش' : 'ادامه پخش'}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8A33D] text-[#2B2420] shadow-sm transition hover:bg-[#f0b14f]"
          >
            {playback.isPlaying ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={stopPlayback}
            aria-label="بستن مینی‌پلیر"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
