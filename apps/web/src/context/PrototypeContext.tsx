'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BANK_SETTINGS,
  INITIAL_ORDERS,
  INITIAL_OWNED_PRODUCT_IDS,
  INITIAL_PROGRESS,
  INITIAL_SESSIONS,
  INITIAL_USER,
  MOCK_DISCOUNTS,
  MOCK_PRODUCTS,
} from '@/lib/mockData';
import { storybookSynth } from '@/lib/audioSynth';
import { normalizeIranMobile, toPersianDigits } from '@/lib/format';
import type {
  AuditLogEntry,
  BankSettings,
  ChildProfile,
  DiscountCode,
  Episode,
  ListeningProgressItem,
  Order,
  Product,
  Role,
  UserProfile,
  UserSession,
} from '@/types/domain';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface PlaybackState {
  episodeId: string | null;
  productId: string | null;
  isPreviewOnly: boolean;
  isPlaying: boolean;
  positionSec: number;
  playbackRate: number;
  sleepTimerMin: number | null; // null | 10 | 20 | 30 | -1 (end of episode)
  sleepRemainingSec: number | null;
}

interface PrototypeContextValue {
  role: Role;
  setRole: (role: Role) => void;
  user: UserProfile;
  updateUserName: (name: string) => void;
  activeChildId: string;
  setActiveChildId: (id: string) => void;
  addChildProfile: (child: Omit<ChildProfile, 'id'>) => void;
  sessions: UserSession[];
  revokeSession: (sessionId: string) => void;
  products: Product[];
  ownedProductIds: string[];
  hasAccessToProduct: (productId: string) => boolean;
  orders: Order[];
  discounts: DiscountCode[];
  bankSettings: BankSettings;
  updateBankSettings: (patch: Partial<BankSettings>) => void;
  auditLogs: AuditLogEntry[];
  progressMap: Record<string, ListeningProgressItem>;
  isOnline: boolean;
  playback: PlaybackState;
  currentEpisode: Episode | null;
  currentProduct: Product | null;
  playEpisode: (episodeId: string, options?: { previewOnly?: boolean }) => void;
  togglePlay: () => void;
  seekTo: (sec: number) => void;
  seekBy: (deltaSec: number) => void;
  setPlaybackRate: (rate: number) => void;
  setSleepTimer: (mins: number | null) => void;
  stopPlayback: () => void;
  createOrder: (productId: string, discountCode?: string) => Order | null;
  submitReceipt: (
    orderId: string,
    payload: {
      fileName: string;
      imageUrl: string;
      cardLast4?: string;
      paidAtLabel?: string;
      bankRef?: string;
    },
  ) => void;
  approveOrder: (orderId: string) => void;
  rejectOrder: (orderId: string, reason: string) => void;
  refundOrder: (orderId: string) => void;
  grantManualAccess: (payload: { mobile: string; productId: string; amountRial: number; note?: string }) => Order;
  revokeManualAccess: (productId: string, reason: string) => void;
  toggleProductFree: (productId: string) => void;
  loginMockAs: (role: Role, mobile?: string, name?: string) => void;
  resetDemoData: () => void;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const PrototypeContext = createContext<PrototypeContextValue | null>(null);

const subscribeOnlineStatus = (callback: () => void) => {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
};

const getOnlineSnapshot = () => (typeof navigator !== 'undefined' ? navigator.onLine : true);
const getOnlineServerSnapshot = () => true;

export function PrototypeProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<Role>('user');
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [activeChildId, setActiveChildId] = useState<string>(INITIAL_USER.childProfiles[0]?.id ?? '');
  const [sessions, setSessions] = useState<UserSession[]>(INITIAL_SESSIONS);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [ownedProductIds, setOwnedProductIds] = useState<string[]>(INITIAL_OWNED_PRODUCT_IDS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [discounts] = useState<DiscountCode[]>(MOCK_DISCOUNTS);
  const [bankSettings, setBankSettings] = useState<BankSettings>(INITIAL_BANK_SETTINGS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [progressMap, setProgressMap] = useState<Record<string, ListeningProgressItem>>(INITIAL_PROGRESS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getOnlineServerSnapshot,
  );

  const [playback, setPlayback] = useState<PlaybackState>({
    episodeId: null,
    productId: null,
    isPreviewOnly: false,
    isPlaying: false,
    positionSec: 0,
    playbackRate: 1,
    sleepTimerMin: null,
    sleepRemainingSec: null,
  });

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeAudioSrcRef = useRef<string | null>(null);

  // Enforce online-only streaming (no offline caching or file downloads)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      showToast('اتصال اینترنت برقرار شد؛ پخش آنلاین در دسترس است.', 'success');
    };
    const handleOffline = () => {
      audioRef.current?.pause();
      storybookSynth.stop();
      setPlayback((prev) => (prev.isPlaying ? { ...prev, isPlaying: false } : prev));
      showToast('اتصال اینترنت قطع شد؛ پخش قصه فقط به‌صورت آنلاین انجام می‌شود.', 'warning');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  const hasAccessToProduct = useCallback(
    (productId: string) => {
      const prod = products.find((p) => p.id === productId);
      if (!prod) return false;
      if (prod.isFree && role !== 'guest') return true;
      if (role === 'owner') return true;
      if (role === 'guest') return false;
      if (ownedProductIds.includes(productId)) return true;
      return products.some(
        (bundle) =>
          ownedProductIds.includes(bundle.id) &&
          bundle.bundleIncludesIds?.includes(productId),
      );
    },
    [ownedProductIds, products, role],
  );

  const findEpisodeAndProduct = useCallback(
    (episodeId: string | null): { episode: Episode | null; product: Product | null } => {
      if (!episodeId) return { episode: null, product: null };
      for (const product of products) {
        const episode = product.episodes.find((ep) => ep.id === episodeId);
        if (episode) return { episode, product };
      }
      return { episode: null, product: null };
    },
    [products],
  );

  const { episode: currentEpisode, product: currentProduct } = useMemo(
    () => findEpisodeAndProduct(playback.episodeId),
    [findEpisodeAndProduct, playback.episodeId],
  );

  const saveEpisodeProgress = useCallback(
    (episode: Episode, rawPositionSec: number, previewOnly: boolean) => {
      if (previewOnly) return;
      const pos = Math.floor(rawPositionSec);
      if (pos <= 0) return;

      setProgressMap((prev) => {
        const existing = prev[episode.id];
        const listenedSec = Math.max(existing?.listenedSec ?? 0, pos);
        const completed = existing?.completed || listenedSec >= episode.durationSec * 0.9;
        return {
          ...prev,
          [episode.id]: {
            episodeId: episode.id,
            productId: episode.productId,
            positionSec: pos,
            listenedSec,
            completed,
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    [],
  );

  const playbackRef = useRef(playback);
  useEffect(() => {
    playbackRef.current = playback;
  }, [playback]);

  // Manage real HTML5 online audio stream + Web Audio fallback when audioUrl is pending upload
  useEffect(() => {
    if (!playback.isPlaying || !currentEpisode) {
      audioRef.current?.pause();
      storybookSynth.stop();
      return;
    }

    const audioUrl = currentEpisode.audioUrl;

    if (audioUrl && typeof Audio !== 'undefined') {
      storybookSynth.stop();
      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.preload = 'none';
      }
      const audio = audioRef.current;

      const applyStartPos = () => {
        const curr = playbackRef.current;
        const maxSec = curr.isPreviewOnly
          ? Math.min(30, Math.floor(audio.duration || currentEpisode.durationSec))
          : Math.floor(audio.duration || currentEpisode.durationSec);
        const startAt = Math.max(0, Math.min(maxSec, curr.positionSec));
        if (Math.abs(audio.currentTime - startAt) > 1.2) {
          audio.currentTime = startAt;
        }
        audio.playbackRate = curr.playbackRate;
      };

      if (activeAudioSrcRef.current !== audioUrl) {
        activeAudioSrcRef.current = audioUrl;
        audio.src = audioUrl;
        audio.load();
      }
      if (audio.readyState >= 1) {
        applyStartPos();
      } else {
        audio.addEventListener('loadedmetadata', applyStartPos, { once: true });
      }
      audio.playbackRate = playback.playbackRate;

      const onTimeUpdate = () => {
        const curr = playbackRef.current;
        if (!curr.isPlaying) return;
        const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : currentEpisode.durationSec;
        const maxSec = curr.isPreviewOnly ? Math.min(30, duration) : duration;
        const pos = Math.min(maxSec, audio.currentTime);
        saveEpisodeProgress(currentEpisode, pos, curr.isPreviewOnly);

        if (pos >= maxSec) {
          audio.pause();
          setPlayback((prev) => ({
            ...prev,
            isPlaying: false,
            positionSec: Math.floor(maxSec),
          }));
          if (curr.isPreviewOnly) {
            showToast('پایان پیش‌نمایش ۳۰ ثانیه‌ای — برای شنیدن کامل بسته را تهیه کنید.', 'info');
          }
          return;
        }

        setPlayback((prev) =>
          Math.floor(prev.positionSec) === Math.floor(pos)
            ? prev
            : { ...prev, positionSec: Math.floor(pos) },
        );
      };

      const onEnded = () => {
        setPlayback((prev) => ({
          ...prev,
          isPlaying: false,
          positionSec: currentEpisode.durationSec,
        }));
      };

      const onError = () => {
        showToast('بارگذاری فایل صوتی با مشکل روبه‌رو شد؛ اتصال اینترنت را بررسی کنید.', 'error');
        setPlayback((prev) => ({ ...prev, isPlaying: false }));
      };

      audio.addEventListener('timeupdate', onTimeUpdate);
      audio.addEventListener('ended', onEnded);
      audio.addEventListener('error', onError);

      void audio.play().catch(() => {
        // Autoplay restriction handled gracefully
      });

      const sleepInterval = window.setInterval(() => {
        setPlayback((prev) => {
          if (!prev.isPlaying || prev.sleepRemainingSec === null) return prev;
          const nextSleep = prev.sleepRemainingSec - 1;
          if (nextSleep <= 0) {
            audio.pause();
            return { ...prev, isPlaying: false, sleepTimerMin: null, sleepRemainingSec: null };
          }
          return { ...prev, sleepRemainingSec: nextSleep };
        });
      }, 1000);

      return () => {
        window.clearInterval(sleepInterval);
        audio.removeEventListener('loadedmetadata', applyStartPos);
        audio.removeEventListener('timeupdate', onTimeUpdate);
        audio.removeEventListener('ended', onEnded);
        audio.removeEventListener('error', onError);
        audio.pause();
      };
    }

    // Fallback Web Audio synth for episodes awaiting large-file upload
    audioRef.current?.pause();
    storybookSynth.start(currentEpisode.melodySeed, playback.playbackRate);

    const interval = window.setInterval(() => {
      const curr = playbackRef.current;
      if (!curr.isPlaying) return;
      const maxSec = curr.isPreviewOnly ? Math.min(30, currentEpisode.durationSec) : currentEpisode.durationSec;
      const nextPos = Math.min(maxSec, curr.positionSec + curr.playbackRate);

      saveEpisodeProgress(currentEpisode, nextPos, curr.isPreviewOnly);

      setPlayback((prev) => {
        if (!prev.isPlaying) return prev;
        let nextSleep = prev.sleepRemainingSec;
        if (nextSleep !== null) {
          nextSleep -= 1;
          if (nextSleep <= 0) {
            storybookSynth.stop();
            return { ...prev, isPlaying: false, sleepTimerMin: null, sleepRemainingSec: null };
          }
        }

        if (nextPos >= maxSec) {
          storybookSynth.stop();
          return {
            ...prev,
            isPlaying: false,
            positionSec: maxSec,
            sleepRemainingSec: prev.sleepTimerMin === -1 ? null : nextSleep,
            sleepTimerMin: prev.sleepTimerMin === -1 ? null : prev.sleepTimerMin,
          };
        }

        return {
          ...prev,
          positionSec: nextPos,
          sleepRemainingSec: nextSleep,
        };
      });
    }, 1000);

    return () => {
      window.clearInterval(interval);
      storybookSynth.stop();
    };
  }, [currentEpisode, playback.isPlaying, playback.playbackRate, saveEpisodeProgress, showToast]);

  const playEpisode = useCallback(
    (episodeId: string, options?: { previewOnly?: boolean }) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        storybookSynth.stop();
        showToast(
          'برای پخش آنلاین قصه باید به اینترنت متصل باشید (امکان دانلود یا پخش آفلاین وجود ندارد).',
          'warning',
        );
        return;
      }
      const { episode, product } = findEpisodeAndProduct(episodeId);
      if (!episode || !product) return;
      const owned = hasAccessToProduct(product.id);
      const previewOnly = options?.previewOnly ?? (!owned && episode.isPreview);

      if (!owned && !episode.isPreview) {
        showToast('برای شنیدن این قسمت ابتدا باید این دوره یا بسته را تهیه کنید.', 'warning');
        return;
      }

      const savedPos = previewOnly ? 0 : progressMap[episode.id]?.positionSec ?? 0;
      const resumePos = savedPos >= episode.durationSec - 5 ? 0 : savedPos;

      setPlayback((prev) => ({
        ...prev,
        episodeId: episode.id,
        productId: product.id,
        isPreviewOnly: previewOnly,
        isPlaying: true,
        positionSec: resumePos,
      }));
    },
    [findEpisodeAndProduct, hasAccessToProduct, progressMap, showToast],
  );

  const togglePlay = useCallback(() => {
    const curr = playbackRef.current;
    if (!curr.episodeId) return;
    if (!curr.isPlaying && typeof navigator !== 'undefined' && !navigator.onLine) {
      storybookSynth.stop();
      showToast(
        'برای پخش آنلاین قصه باید به اینترنت متصل باشید (امکان دانلود یا پخش آفلاین وجود ندارد).',
        'warning',
      );
      return;
    }
    setPlayback((prev) => {
      if (!prev.episodeId) return prev;
      return { ...prev, isPlaying: !prev.isPlaying };
    });
  }, [showToast]);

  const seekTo = useCallback(
    (sec: number) => {
      const ep = currentEpisode;
      if (!ep) return;
      const curr = playbackRef.current;
      const maxSec = curr.isPreviewOnly ? Math.min(30, ep.durationSec) : ep.durationSec;
      const clamped = Math.max(0, Math.min(maxSec, sec));
      if (audioRef.current && ep.audioUrl) {
        audioRef.current.currentTime = clamped;
      }
      saveEpisodeProgress(ep, clamped, curr.isPreviewOnly);
      setPlayback((prev) => ({
        ...prev,
        positionSec: clamped,
      }));
    },
    [currentEpisode, saveEpisodeProgress],
  );

  const seekBy = useCallback(
    (deltaSec: number) => {
      seekTo(playbackRef.current.positionSec + deltaSec);
    },
    [seekTo],
  );

  const setPlaybackRate = useCallback((rate: number) => {
    setPlayback((prev) => ({ ...prev, playbackRate: rate }));
  }, []);

  const setSleepTimer = useCallback(
    (mins: number | null) => {
      setPlayback((prev) => ({
        ...prev,
        sleepTimerMin: mins,
        sleepRemainingSec: mins && mins > 0 ? mins * 60 : null,
      }));
      if (mins === null) {
        showToast('تایمر خواب خاموش شد.', 'info');
      } else if (mins === -1) {
        showToast('پخش پس از پایان همین قصه متوقف می‌شود.', 'info');
      } else {
        showToast(`تایمر خواب برای ${toPersianDigits(mins)} دقیقه تنظیم شد.`, 'info');
      }
    },
    [showToast],
  );

  const stopPlayback = useCallback(() => {
    audioRef.current?.pause();
    storybookSynth.stop();
    setPlayback({
      episodeId: null,
      productId: null,
      isPreviewOnly: false,
      isPlaying: false,
      positionSec: 0,
      playbackRate: 1,
      sleepTimerMin: null,
      sleepRemainingSec: null,
    });
  }, []);

  const setRole = useCallback(
    (nextRole: Role) => {
      setRoleState(nextRole);
      setUser((prev) => ({ ...prev, role: nextRole }));
      const labels: Record<Role, string> = {
        guest: 'مهمان (کاربر واردنشده)',
        user: 'والد (کاربر عادی)',
        support: 'پشتیبان ادمین',
        owner: 'مدیر کل (Owner)',
      };
      showToast(`نمای پیش‌نمونه به نقش «${labels[nextRole]}» تغییر یافت.`, 'info');
    },
    [showToast],
  );

  const loginMockAs = useCallback(
    (nextRole: Role, mobile?: string, name?: string) => {
      setRoleState(nextRole);
      setUser((prev) => ({
        ...prev,
        role: nextRole,
        mobile: mobile ? normalizeIranMobile(mobile) : prev.mobile,
        name: name?.trim() ? name.trim() : prev.name,
      }));
      showToast('خوش آمدید! ورود با موفقیت انجام شد.', 'success');
    },
    [showToast],
  );

  const updateUserName = useCallback(
    (name: string) => {
      if (!name.trim()) return;
      setUser((prev) => ({ ...prev, name: name.trim() }));
      showToast('نام حساب کاربری به‌روزرسانی شد.', 'success');
    },
    [showToast],
  );

  const addChildProfile = useCallback(
    (child: Omit<ChildProfile, 'id'>) => {
      const created: ChildProfile = {
        ...child,
        id: `child-${Date.now()}`,
      };
      setUser((prev) => ({
        ...prev,
        childProfiles: [...prev.childProfiles, created],
      }));
      setActiveChildId(created.id);
      showToast(`پروفایل کودک «${created.name}» اضافه شد.`, 'success');
    },
    [showToast],
  );

  const revokeSession = useCallback(
    (sessionId: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      showToast('نشست دستگاه انتخاب‌شده با موفقیت لغو شد.', 'success');
    },
    [showToast],
  );

  const appendAudit = useCallback((entry: Omit<AuditLogEntry, 'id' | 'createdAt'>) => {
    setAuditLogs((prev) => [
      {
        ...entry,
        id: `aud-${Date.now()}`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  const createOrder = useCallback(
    (productId: string, discountCode?: string): Order | null => {
      const prod = products.find((p) => p.id === productId);
      if (!prod) return null;

      let discountAmountRial = 0;
      let appliedCode: string | undefined;
      if (discountCode?.trim()) {
        const matched = discounts.find(
          (d) => d.active && d.code.toUpperCase() === discountCode.trim().toUpperCase(),
        );
        if (matched) {
          appliedCode = matched.code;
          discountAmountRial =
            matched.type === 'percent'
              ? Math.round((prod.priceRial * matched.value) / 100)
              : Math.min(prod.priceRial, matched.value);
        }
      }

      const now = new Date();
      const expires = new Date(now.getTime() + 48 * 3600 * 1000);
      const codeNum = 1043 + orders.length;
      const newOrder: Order = {
        id: `ord-${codeNum}`,
        code: `QS-${codeNum}`,
        userId: user.id,
        userName: user.name,
        userMobile: user.mobile,
        productId: prod.id,
        productTitle: prod.title,
        productCover: prod.coverUrl,
        subtotalRial: prod.priceRial,
        discountAmountRial,
        totalRial: Math.max(0, prod.priceRial - discountAmountRial),
        discountCode: appliedCode,
        status: 'pending_payment',
        source: 'app',
        expiresAt: expires.toISOString(),
        createdAt: now.toISOString(),
        events: [
          {
            id: `ev-${Date.now()}`,
            actorName: user.name,
            actorRole: role === 'guest' ? 'user' : role,
            fromStatus: null,
            toStatus: 'pending_payment',
            note: appliedCode ? `ثبت سفارش با کد تخفیف ${appliedCode}` : 'ثبت سفارش از فروشگاه',
            createdAt: now.toISOString(),
          },
        ],
      };

      setOrders((prev) => [newOrder, ...prev]);
      showToast(`سفارش ${newOrder.code} ثبت شد.`, 'success');
      return newOrder;
    },
    [discounts, orders.length, products, role, showToast, user.id, user.mobile, user.name],
  );

  const submitReceipt = useCallback(
    (
      orderId: string,
      payload: {
        fileName: string;
        imageUrl: string;
        cardLast4?: string;
        paidAtLabel?: string;
        bankRef?: string;
      },
    ) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          return {
            ...order,
            status: 'pending_review',
            receipt: {
              id: `rcpt-${Date.now()}`,
              imageUrl: payload.imageUrl,
              fileName: payload.fileName,
              imageHash: `sha256:${Math.random().toString(16).slice(2, 10)}`,
              cardLast4: payload.cardLast4,
              paidAtLabel: payload.paidAtLabel,
              bankRef: payload.bankRef,
              submittedAt: now,
            },
            events: [
              ...order.events,
              {
                id: `ev-${Date.now()}`,
                actorName: order.userName,
                actorRole: 'user',
                fromStatus: order.status,
                toStatus: 'pending_review',
                note: 'بارگذاری تصویر فیش واریزی و ارسال برای بررسی ادمین',
                createdAt: now,
              },
            ],
          };
        }),
      );
      showToast('فیش واریزی با موفقیت ثبت و به صف بررسی ادمین ارسال شد.', 'success');
    },
    [showToast],
  );

  const approveOrder = useCallback(
    (orderId: string) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target || target.status === 'approved') return;
      const now = new Date().toISOString();
      const actorRole: Role = role === 'owner' ? 'owner' : 'support';
      const actorName = actorRole === 'owner' ? 'مدیر کل (استاد رئیسی)' : 'پشتیبان ایتا (زهرا)';

      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          return {
            ...order,
            status: 'approved',
            events: [
              ...order.events,
              {
                id: `ev-${Date.now()}`,
                actorName,
                actorRole,
                fromStatus: order.status,
                toStatus: 'approved',
                note: 'تأیید واریز و فعال‌سازی خودکار دسترسی محصول',
                createdAt: now,
              },
            ],
          };
        }),
      );

      setOwnedProductIds((prev) => (prev.includes(target.productId) ? prev : [...prev, target.productId]));
      appendAudit({
        actorName,
        actorRole,
        action: 'ORDER_APPROVED',
        targetType: 'Order',
        targetLabel: target.code,
        details: `تأیید سفارش ${target.code} و فعال‌سازی «${target.productTitle}»`,
      });
      showToast(`سفارش ${target.code} تأیید و دسترسی محصول فعال شد.`, 'success');
    },
    [appendAudit, orders, role, showToast],
  );

  const rejectOrder = useCallback(
    (orderId: string, reason: string) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;
      const now = new Date().toISOString();
      const actorRole: Role = role === 'owner' ? 'owner' : 'support';
      const actorName = actorRole === 'owner' ? 'مدیر کل (استاد رئیسی)' : 'پشتیبان ایتا (زهرا)';

      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          return {
            ...order,
            status: 'rejected',
            receipt: order.receipt ? { ...order.receipt, reviewNote: reason } : undefined,
            events: [
              ...order.events,
              {
                id: `ev-${Date.now()}`,
                actorName,
                actorRole,
                fromStatus: order.status,
                toStatus: 'rejected',
                note: reason,
                createdAt: now,
              },
            ],
          };
        }),
      );

      appendAudit({
        actorName,
        actorRole,
        action: 'ORDER_REJECTED',
        targetType: 'Order',
        targetLabel: target.code,
        details: `رد سفارش ${target.code}: ${reason}`,
      });
      showToast(`سفارش ${target.code} با ثبت دلیل رد شد.`, 'warning');
    },
    [appendAudit, orders, role, showToast],
  );

  const refundOrder = useCallback(
    (orderId: string) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;
      const now = new Date().toISOString();
      const actorRole: Role = role === 'owner' ? 'owner' : 'support';
      const actorName = actorRole === 'owner' ? 'مدیر کل (استاد رئیسی)' : 'پشتیبان ایتا (زهرا)';

      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          return {
            ...order,
            status: 'refunded',
            events: [
              ...order.events,
              {
                id: `ev-${Date.now()}`,
                actorName,
                actorRole,
                fromStatus: order.status,
                toStatus: 'refunded',
                note: 'ثبت استرداد وجه و لغو دسترسی محصول',
                createdAt: now,
              },
            ],
          };
        }),
      );
      setOwnedProductIds((prev) => prev.filter((id) => id !== target.productId));
      appendAudit({
        actorName,
        actorRole,
        action: 'ORDER_REFUNDED',
        targetType: 'Order',
        targetLabel: target.code,
        details: `استرداد سفارش ${target.code} و لغو دسترسی`,
      });
      showToast(`سفارش ${target.code} مسترد و دسترسی آن لغو شد.`, 'info');
    },
    [appendAudit, orders, role, showToast],
  );

  const grantManualAccess = useCallback(
    (payload: { mobile: string; productId: string; amountRial: number; note?: string }): Order => {
      const prod = products.find((p) => p.id === payload.productId) ?? products[0];
      const mobile = normalizeIranMobile(payload.mobile);
      const now = new Date().toISOString();
      const codeNum = 1043 + orders.length;
      const actorRole: Role = role === 'owner' ? 'owner' : 'support';
      const actorName = actorRole === 'owner' ? 'مدیر کل (استاد رئیسی)' : 'پشتیبان ایتا (زهرا)';

      const created: Order = {
        id: `ord-${codeNum}`,
        code: `QS-${codeNum}`,
        userId: mobile === user.mobile ? user.id : `user-${mobile}`,
        userName: mobile === user.mobile ? user.name : 'کاربر پیام‌رسان',
        userMobile: mobile,
        productId: prod.id,
        productTitle: prod.title,
        productCover: prod.coverUrl,
        subtotalRial: payload.amountRial,
        discountAmountRial: 0,
        totalRial: payload.amountRial,
        status: 'approved',
        source: 'messenger',
        expiresAt: now,
        createdAt: now,
        events: [
          {
            id: `ev-${Date.now()}`,
            actorName,
            actorRole,
            fromStatus: null,
            toStatus: 'approved',
            note: payload.note?.trim() || 'فروش از پیام‌رسان و اعطای دستی دسترسی',
            createdAt: now,
          },
        ],
      };

      setOrders((prev) => [created, ...prev]);
      if (mobile === user.mobile) {
        setOwnedProductIds((prev) => (prev.includes(prod.id) ? prev : [...prev, prod.id]));
      }
      appendAudit({
        actorName,
        actorRole,
        action: 'MANUAL_ENTITLEMENT_GRANTED',
        targetType: 'User',
        targetLabel: mobile,
        details: `اعطای دستی «${prod.title}» به شماره ${toPersianDigits(mobile)}`,
      });
      showToast(`دسترسی «${prod.title}» برای ${toPersianDigits(mobile)} فعال شد.`, 'success');
      return created;
    },
    [appendAudit, orders.length, products, role, showToast, user.id, user.mobile, user.name],
  );

  const revokeManualAccess = useCallback(
    (productId: string, reason: string) => {
      const prod = products.find((p) => p.id === productId);
      setOwnedProductIds((prev) => prev.filter((id) => id !== productId));
      appendAudit({
        actorName: role === 'owner' ? 'مدیر کل (استاد رئیسی)' : 'پشتیبان ایتا (زهرا)',
        actorRole: role === 'owner' ? 'owner' : 'support',
        action: 'ENTITLEMENT_REVOKED',
        targetType: 'Product',
        targetLabel: prod?.title ?? productId,
        details: reason,
      });
      showToast(`دسترسی «${prod?.title ?? 'محصول'}» لغو شد.`, 'warning');
    },
    [appendAudit, products, role, showToast],
  );

  const toggleProductFree = useCallback(
    (productId: string) => {
      const target = products.find((p) => p.id === productId);
      if (!target) return;
      const nextFree = !target.isFree;
      const basePrice = MOCK_PRODUCTS.find((p) => p.id === productId)?.priceRial || 2_500_000;

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                isFree: nextFree,
                priceRial: nextFree ? 0 : basePrice,
              }
            : p,
        ),
      );
      appendAudit({
        actorName: 'مدیر کل (استاد رئیسی)',
        actorRole: 'owner',
        action: nextFree ? 'PRODUCT_SET_FREE' : 'PRODUCT_SET_PAID',
        targetType: 'Product',
        targetLabel: target.title,
        details: nextFree
          ? `رایگان‌سازی محصول «${target.title}» توسط مدیر کل`
          : `بازگردانی محصول «${target.title}» به حالت پولی`,
      });
      showToast(
        nextFree
          ? `«${target.title}» توسط ادمین رایگان شد.`
          : `«${target.title}» به حالت پولی بازگشت.`,
        'success',
      );
    },
    [appendAudit, products, showToast],
  );

  const updateBankSettings = useCallback(
    (patch: Partial<BankSettings>) => {
      setBankSettings((prev) => ({ ...prev, ...patch }));
      appendAudit({
        actorName: 'مدیر کل (استاد رئیسی)',
        actorRole: 'owner',
        action: 'SETTINGS_UPDATED',
        targetType: 'Settings',
        targetLabel: 'تنظیمات پرداخت و پنل',
        details: 'به‌روزرسانی مشخصات بانکی و پیکربندی سامانه',
      });
      showToast('تنظیمات با موفقیت ذخیره شد.', 'success');
    },
    [appendAudit, showToast],
  );

  const resetDemoData = useCallback(() => {
    stopPlayback();
    setRoleState('user');
    setUser(INITIAL_USER);
    setActiveChildId(INITIAL_USER.childProfiles[0]?.id ?? '');
    setSessions(INITIAL_SESSIONS);
    setProducts(MOCK_PRODUCTS);
    setOwnedProductIds(INITIAL_OWNED_PRODUCT_IDS);
    setOrders(INITIAL_ORDERS);
    setBankSettings(INITIAL_BANK_SETTINGS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setProgressMap(INITIAL_PROGRESS);
    showToast('تمام داده‌های آزمایشی به حالت اولیه بازگردانی شدند.', 'info');
  }, [showToast, stopPlayback]);

  const value = useMemo<PrototypeContextValue>(
    () => ({
      role,
      setRole,
      user,
      updateUserName,
      activeChildId,
      setActiveChildId,
      addChildProfile,
      sessions,
      revokeSession,
      products,
      ownedProductIds,
      hasAccessToProduct,
      orders,
      discounts,
      bankSettings,
      updateBankSettings,
      auditLogs,
      progressMap,
      isOnline,
      playback,
      currentEpisode,
      currentProduct,
      playEpisode,
      togglePlay,
      seekTo,
      seekBy,
      setPlaybackRate,
      setSleepTimer,
      stopPlayback,
      createOrder,
      submitReceipt,
      approveOrder,
      rejectOrder,
      refundOrder,
      grantManualAccess,
      revokeManualAccess,
      toggleProductFree,
      loginMockAs,
      resetDemoData,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      activeChildId,
      addChildProfile,
      approveOrder,
      auditLogs,
      bankSettings,
      createOrder,
      currentEpisode,
      currentProduct,
      discounts,
      dismissToast,
      grantManualAccess,
      hasAccessToProduct,
      isOnline,
      loginMockAs,
      orders,
      ownedProductIds,
      playEpisode,
      playback,
      products,
      progressMap,
      refundOrder,
      rejectOrder,
      resetDemoData,
      revokeManualAccess,
      toggleProductFree,
      revokeSession,
      role,
      seekBy,
      seekTo,
      sessions,
      setRole,
      setSleepTimer,
      setPlaybackRate,
      showToast,
      stopPlayback,
      submitReceipt,
      toasts,
      togglePlay,
      updateBankSettings,
      updateUserName,
      user,
    ],
  );

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>;
}

export function usePrototype() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) {
    throw new Error('usePrototype must be used within PrototypeProvider');
  }
  return ctx;
}
