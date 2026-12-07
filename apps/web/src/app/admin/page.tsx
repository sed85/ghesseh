'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileAudio,
  Lock,
  Package,
  Search,
  Settings,
  Shield,
  Tag,
  TrendingUp,
  UserPlus,
  Users,
  X,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import { REJECTION_REASONS } from '@/lib/mockData';
import {
  formatCardMask,
  formatJalaliDateTime,
  formatToman,
  isValidIranMobile,
  toPersianDigits,
} from '@/lib/format';
import type { Order } from '@/types/domain';

type AdminTab =
  | 'dashboard'
  | 'queue'
  | 'orders'
  | 'users'
  | 'products'
  | 'discounts'
  | 'settings'
  | 'audit';

export default function AdminDashboardPage() {
  const {
    role,
    setRole,
    orders,
    products,
    discounts,
    bankSettings,
    updateBankSettings,
    auditLogs,
    approveOrder,
    rejectOrder,
    refundOrder,
    grantManualAccess,
    revokeManualAccess,
    toggleProductFree,
    ownedProductIds,
    showToast,
  } = usePrototype();

  const [activeTab, setActiveTab] = useState<AdminTab>('queue');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminOtp, setAdminOtp] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [zoomReceiptUrl, setZoomReceiptUrl] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState(REJECTION_REASONS[0]);

  // Quick 3-line Messenger Grant state
  const [grantMobile, setGrantMobile] = useState('09123456789');
  const [grantProductId, setGrantProductId] = useState(products[2]?.id ?? products[0]?.id ?? '');
  const [grantAmountToman, setGrantAmountToman] = useState('420000');

  // Settings local draft
  const [cardDraft, setCardDraft] = useState(bankSettings.cardNumber);
  const [ibanDraft, setIbanDraft] = useState(bankSettings.iban);
  const [holderDraft, setHolderDraft] = useState(bankSettings.accountHolder);

  const isAdmin = role === 'support' || role === 'owner';
  const isOwner = role === 'owner';

  const pendingQueue = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'pending_review')
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [orders],
  );

  const approvedSalesRial = useMemo(
    () => orders.filter((o) => o.status === 'approved').reduce((sum, o) => sum + o.totalRial, 0),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q.toLowerCase()) ||
        o.userMobile.includes(q) ||
        o.userName.includes(q) ||
        o.productTitle.includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  // Separate Admin Login Screen when role is guest/user
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="animate-fade-up rounded-[28px] border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-md sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1F5C4A] text-white shadow-sm">
              <Shield className="h-8 w-8" />
            </div>
            <h1 className="font-story mt-4 text-3xl text-[#1F5C4A]">ورود جداگانه پنل مدیریت</h1>
            <p className="mt-1 text-xs leading-6 text-[#6C5E56]">
              این مسیر مخصوص نقش‌های «پشتیبان (Support)» و «مدیر کل (Owner)» با رمز قوی و کد یک‌بارمصرف اجباری است.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setRole('owner');
            }}
            className="mt-6 space-y-3"
          >
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2B2420]">رمز عبور ادمین</label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="رمز قوی ادمین"
                className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-sm outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2B2420]">کد OTP اجباری</label>
              <input
                type="text"
                inputMode="numeric"
                value={adminOtp}
                onChange={(e) => setAdminOtp(e.target.value)}
                placeholder="۱۲۳۴۵"
                className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-sm outline-none"
              />
            </div>

            <div className="grid gap-2 pt-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRole('support')}
                className="min-h-[50px] rounded-2xl bg-[#E8A33D] px-4 text-sm font-extrabold text-[#2B2420] hover:bg-[#d8942e]"
              >
                ورود آزمایشی پشتیبان
              </button>
              <button
                type="submit"
                className="min-h-[50px] rounded-2xl bg-[#1F5C4A] px-4 text-sm font-extrabold text-white hover:bg-[#164437]"
              >
                ورود آزمایشی مدیر کل
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; badge?: number; ownerOnly?: boolean }[] = [
    { id: 'dashboard', label: 'داشبورد' },
    { id: 'queue', label: 'صف تأیید فیش', badge: pendingQueue.length },
    { id: 'orders', label: 'سفارش‌ها' },
    { id: 'users', label: 'کاربران و اعطای دستی' },
    { id: 'products', label: 'محصولات و فایل‌ها', ownerOnly: true },
    { id: 'discounts', label: 'کدهای تخفیف', ownerOnly: true },
    { id: 'settings', label: 'تنظیمات', ownerOnly: true },
    { id: 'audit', label: 'گزارش فعالیت', ownerOnly: true },
  ];

  const handleQuickGrant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIranMobile(grantMobile)) {
      showToast('شماره موبایل معتبر ۰۹xxxxxxxxx وارد کنید.', 'warning');
      return;
    }
    const toman = Number(grantAmountToman.replace(/\D/g, '')) || 0;
    grantManualAccess({
      mobile: grantMobile,
      productId: grantProductId,
      amountRial: toman * 10,
    });
  };

  const handleExportCsv = () => {
    const header = 'کد سفارش,موبایل,محصول,مبلغ(تومان),وضعیت,منبع\n';
    const rows = filteredOrders
      .map(
        (o) =>
          `${o.code},${o.userMobile},${o.productTitle},${Math.round(o.totalRial / 10)},${o.status},${o.source}`,
      )
      .join('\n');
    const blob = new Blob([`\uFEFF${header}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ghesseh-orders-export.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('خروجی اکسل/CSV سفارش‌ها آماده دانلود شد.', 'success');
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#1F5C4A] px-3 py-0.5 text-xs font-bold text-white">
              {isOwner ? 'نقش: مدیر کل (Owner)' : 'نقش: پشتیبان (Support)'}
            </span>
            <span className="text-xs text-[#6C5E56]">
              {isOwner
                ? 'دسترسی کامل به تمام ماژول‌ها، قیمت‌ها، تنظیمات و گزارش‌ها'
                : 'دسترسی محدود پشتیبان: تأیید/رد فیش، جستجوی کاربر و اعطای دسترسی دستی'}
            </span>
          </div>
          <h1 className="font-story mt-2 text-3xl text-[#1F5C4A]">پنل مدیریت آوای قصه</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRole(isOwner ? 'support' : 'owner')}
            className="min-h-[44px] rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-xs font-bold text-[#2B2420] hover:bg-[#F4EBDD]"
          >
            تغییر نقش به {isOwner ? 'پشتیبان' : 'مدیر کل'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#E8A33D] px-4 text-xs font-extrabold text-[#2B2420]"
          >
            <span>صف تأیید فیش</span>
            <span className="rounded-full bg-[#2B2420] px-2 py-0.5 text-white">
              {toPersianDigits(pendingQueue.length)}
            </span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const disabled = Boolean(tab.ownerOnly && !isOwner);
          return (
            <button
              key={tab.id}
              type="button"
              disabled={disabled}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-[#1F5C4A] text-white shadow-sm'
                  : disabled
                    ? 'cursor-not-allowed border border-[#E7DCCB] bg-[#F4EBDD]/50 text-[#6C5E56]/60'
                    : 'border border-[#E7DCCB] bg-[#FFFDF9] text-[#2B2420] hover:bg-[#F4EBDD]'
              }`}
            >
              {disabled ? <Lock className="h-3.5 w-3.5" /> : null}
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && tab.badge > 0 ? (
                <span className="rounded-full bg-[#E8A33D] px-2 py-0.5 text-[11px] font-extrabold text-[#2B2420]">
                  {toPersianDigits(tab.badge)}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* 1. Dashboard Overview */}
      {activeTab === 'dashboard' ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setActiveTab('queue')}
              className="rounded-3xl border-2 border-[#E8A33D] bg-[#FDF2DD] p-5 text-right shadow-sm transition hover:-translate-y-0.5"
            >
              <div className="text-xs font-bold text-[#8E5608]">در انتظار بررسی فیش</div>
              <div className="font-story mt-2 text-4xl text-[#2B2420]">
                {toPersianDigits(pendingQueue.length)} سفارش
              </div>
              <div className="mt-1 text-xs font-bold text-[#1F5C4A]">مشاهده صف تأیید ←</div>
            </button>

            <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-[#6C5E56]">
                <span>فروش تأییدشده ماه</span>
                <TrendingUp className="h-4 w-4 text-[#1F5C4A]" />
              </div>
              <div className="font-story mt-2 text-3xl text-[#1F5C4A]">
                {formatToman(approvedSalesRial)}
              </div>
              <div className="mt-1 text-xs text-[#6C5E56]">مبنای نمایش: تومان</div>
            </div>

            <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-[#6C5E56]">
                <span>کاربران ثبت‌نامی جدید</span>
                <Users className="h-4 w-4 text-[#E8A33D]" />
              </div>
              <div className="font-story mt-2 text-3xl text-[#2B2420]">۴۸ خانواده</div>
              <div className="mt-1 text-xs text-[#6C5E56]">۱۲ خانواده در هفته جاری</div>
            </div>

            <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-[#6C5E56]">
                <span>پرشنونده‌ترین پک</span>
                <FileAudio className="h-4 w-4 text-[#1F5C4A]" />
              </div>
              <div className="mt-2 text-lg font-extrabold text-[#2B2420]">ماجراهای جنگل فیروزه‌ای</div>
              <div className="mt-1 text-xs text-[#6C5E56]">۳۴۲ بار پخش در ماه</div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
            <h2 className="font-story text-2xl text-[#1F5C4A]">ثبت سریع فروش پیام‌رسان (زیر ۳۰ ثانیه)</h2>
            <p className="mt-1 text-xs text-[#6C5E56]">
              مناسب فروش در ایتا و تلگرام: اگر شماره موبایل هنوز ثبت‌نام نکرده باشد، حساب خودکار ساخته می‌شود.
            </p>
            <form onSubmit={handleQuickGrant} className="mt-4 grid gap-3 sm:grid-cols-4">
              <input
                type="tel"
                dir="ltr"
                value={grantMobile}
                onChange={(e) => setGrantMobile(e.target.value)}
                placeholder="09123456789"
                className="min-h-[48px] rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3.5 text-left text-sm font-bold outline-none"
              />
              <select
                value={grantProductId}
                onChange={(e) => setGrantProductId(e.target.value)}
                className="min-h-[48px] rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3 text-sm outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                inputMode="numeric"
                value={grantAmountToman}
                onChange={(e) => setGrantAmountToman(e.target.value)}
                placeholder="مبلغ دریافتی (تومان)"
                className="min-h-[48px] rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3.5 text-sm outline-none"
              />
              <button
                type="submit"
                className="min-h-[48px] rounded-2xl bg-[#1F5C4A] px-5 text-sm font-extrabold text-white transition hover:bg-[#164437]"
              >
                فعال کن
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {/* 2. FIFO Receipt Approval Queue (Oldest First) */}
      {activeTab === 'queue' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-story text-2xl text-[#1F5C4A]">
              صف تأیید فیش (قدیمی‌ترین سفارش در اولویت)
            </h2>
            <span className="text-xs font-bold text-[#6C5E56]">
              {toPersianDigits(pendingQueue.length)} مورد در صف
            </span>
          </div>

          {pendingQueue.length === 0 ? (
            <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-10 text-center text-sm font-bold text-[#1F5C4A]">
              همه فیش‌های واریزی بررسی شده‌اند! صف بررسی خالی است.
            </div>
          ) : (
            <div className="space-y-4">
              {pendingQueue.map((order) => (
                <article
                  key={order.id}
                  className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm"
                >
                  <div className="grid gap-5 md:grid-cols-12">
                    {/* Receipt Preview + Zoom */}
                    <div className="md:col-span-4">
                      <div className="relative overflow-hidden rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE]">
                        <Image
                          src={order.receipt?.imageUrl ?? order.productCover}
                          alt={`فیش ${order.code}`}
                          width={480}
                          height={280}
                          unoptimized
                          className="h-52 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setZoomReceiptUrl(order.receipt?.imageUrl ?? order.productCover)
                          }
                          className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-xl bg-[#2B2420]/85 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <ZoomIn className="h-3.5 w-3.5" />
                          <span>بزرگ‌نمایی فیش</span>
                        </button>
                      </div>
                    </div>

                    {/* Side-by-side Order Details & Actions */}
                    <div className="flex flex-col justify-between space-y-4 md:col-span-8">
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-xl bg-[#E5F0EC] px-3 py-1 text-sm font-extrabold text-[#1F5C4A]">
                              {order.code}
                            </span>
                            <span className="text-xs font-medium text-[#6C5E56]">
                              {formatJalaliDateTime(order.createdAt)}
                            </span>
                          </div>
                          <div className="text-xl font-extrabold text-[#1F5C4A]">
                            {formatToman(order.totalRial)}
                          </div>
                        </div>

                        {order.receipt?.isDuplicateHash ? (
                          <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-950">
                            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                            <span>
                              هشدار فیش تکراری: تصویر این فیش با هش مشابه در سامانه ثبت شده است!
                            </span>
                          </div>
                        ) : null}

                        <div className="grid gap-2 rounded-2xl bg-[#FBF6EE] p-3.5 text-sm sm:grid-cols-2">
                          <div>
                            خریدار: <strong>{order.userName}</strong> ({toPersianDigits(order.userMobile)})
                          </div>
                          <div>
                            محصول: <strong>{order.productTitle}</strong>
                          </div>
                          <div>
                            ۴ رقم آخر کارت:{' '}
                            <strong>{order.receipt?.cardLast4 ? toPersianDigits(order.receipt.cardLast4) : 'ثبت نشده'}</strong>
                          </div>
                          <div>
                            شماره پیگیری:{' '}
                            <strong>{order.receipt?.bankRef ? toPersianDigits(order.receipt.bankRef) : 'ثبت نشده'}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => approveOrder(order.id)}
                          className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#1F5C4A] px-6 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#164437]"
                        >
                          <CheckCircle2 className="h-5 w-5" />
                          <span>تأیید و فعال‌سازی دسترسی</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectTarget(order);
                            setRejectReason(REJECTION_REASONS[0]);
                          }}
                          className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-6 text-sm font-extrabold text-rose-800 transition hover:bg-rose-100"
                        >
                          <XCircle className="h-5 w-5" />
                          <span>رد با دلیل آماده</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* 3. Orders Search + Excel Export */}
      {activeTab === 'orders' ? (
        <div className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C5E56]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو با موبایل، کد QS یا محصول..."
                className="min-h-[46px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] pr-10 pl-4 text-sm outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-h-[46px] rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3 text-xs font-bold outline-none"
              >
                <option value="all">همه وضعیت‌ها</option>
                <option value="pending_payment">در انتظار پرداخت</option>
                <option value="pending_review">در انتظار بررسی</option>
                <option value="approved">تأیید شده</option>
                <option value="rejected">رد شده</option>
                <option value="refunded">مسترد شده</option>
              </select>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-[#E8A33D] px-4 text-xs font-extrabold text-[#2B2420]"
              >
                <Download className="h-4 w-4" />
                <span>خروجی Excel / CSV</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-[#1F5C4A]">{order.code}</span>
                    <OrderStatusBadge status={order.status} />
                    <span className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-bold text-[#6C5E56]">
                      {order.source === 'messenger' ? 'پیام‌رسان' : 'اپلیکیشن'}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#2B2420]">
                    {order.productTitle} — {order.userName} ({toPersianDigits(order.userMobile)})
                  </div>
                  <div className="text-xs text-[#6C5E56]">
                    {formatToman(order.totalRial)} • {formatJalaliDateTime(order.createdAt)}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/orders/${order.id}`}
                    className="rounded-xl border border-[#E7DCCB] bg-[#FFFDF9] px-3 py-2 text-xs font-bold text-[#1F5C4A]"
                  >
                    تاریخچه و جزئیات
                  </Link>
                  {order.status === 'approved' ? (
                    <button
                      type="button"
                      onClick={() => refundOrder(order.id)}
                      className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-200"
                    >
                      استرداد و لغو دسترسی
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* 4. Users & Manual Access (Support + Owner) */}
      {activeTab === 'users' ? (
        <div className="space-y-6">
          <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-[#1F5C4A]" />
              <h2 className="font-story text-2xl text-[#1F5C4A]">
                میان‌بر اعطای دسترسی دستی / فروش پیام‌رسان
              </h2>
            </div>
            <form onSubmit={handleQuickGrant} className="mt-4 grid gap-3 sm:grid-cols-4">
              <input
                type="tel"
                dir="ltr"
                value={grantMobile}
                onChange={(e) => setGrantMobile(e.target.value)}
                placeholder="09123456789"
                className="min-h-[48px] rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3.5 text-left text-sm font-bold outline-none"
              />
              <select
                value={grantProductId}
                onChange={(e) => setGrantProductId(e.target.value)}
                className="min-h-[48px] rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3 text-sm outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                inputMode="numeric"
                value={grantAmountToman}
                onChange={(e) => setGrantAmountToman(e.target.value)}
                placeholder="مبلغ (تومان)"
                className="min-h-[48px] rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3.5 text-sm outline-none"
              />
              <button
                type="submit"
                className="min-h-[48px] rounded-2xl bg-[#E8A33D] px-5 text-sm font-extrabold text-[#2B2420]"
              >
                اعطای فوری دسترسی
              </button>
            </form>
          </div>

          <div className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
            <h3 className="font-story text-xl text-[#2B2420]">
              دسترسی‌های فعلی کاربر نمونه (مریم رضایی • ۰۹۱۲۳۴۵۶۷۸۹)
            </h3>
            <div className="mt-4 space-y-2">
              {products
                .filter((p) => ownedProductIds.includes(p.id))
                .map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FBF6EE] px-4 py-3"
                  >
                    <span className="text-sm font-bold text-[#2B2420]">{p.title}</span>
                    {!p.isFree ? (
                      <button
                        type="button"
                        onClick={() => revokeManualAccess(p.id, 'لغو دستی از پنل پشتیبان')}
                        className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        لغو دسترسی
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-[#1F5C4A]">رایگان همگانی</span>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* 5. Products & Media Pipeline (Owner Only) */}
      {activeTab === 'products' && isOwner ? (
        <div className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-[#1F5C4A]" />
              <h2 className="font-story text-2xl text-[#1F5C4A]">مدیریت محصولات و وضعیت پردازش HLS</h2>
            </div>
            <button
              type="button"
              onClick={() => showToast('فرم ایجاد/ویرایش محصول در فاز ۲ متصل به بک‌اند می‌شود.', 'info')}
              className="rounded-2xl bg-[#1F5C4A] px-4 py-2.5 text-xs font-bold text-white"
            >
              + افزودن محصول جدید
            </button>
          </div>

          <div className="space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] p-4"
              >
                <div className="flex items-center gap-3">
                  <Image
                    src={p.coverUrl}
                    alt={p.title}
                    width={112}
                    height={112}
                    sizes="56px"
                    loading="lazy"
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-[#2B2420]">{p.title}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          p.isFree
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-[#FDF2DD] text-[#8E5608]'
                        }`}
                      >
                        {p.isFree ? 'رایگان توسط ادمین' : 'پولی (پیش‌فرض)'}
                      </span>
                    </div>
                    <div className="text-xs text-[#6C5E56]">
                      {toPersianDigits(p.episodes.length)} قسمت • {formatToman(p.priceRial)}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleProductFree(p.id)}
                    className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      p.isFree
                        ? 'border border-[#E7DCCB] bg-[#FFFDF9] text-[#8E5608] hover:bg-[#FDF2DD]'
                        : 'bg-[#1F5C4A] text-white hover:bg-[#164437]'
                    }`}
                  >
                    {p.isFree ? 'تبدیل به پولی' : 'رایگان کن (توسط ادمین)'}
                  </button>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                    HLS AES-128 (96 / 128 kbps) آماده
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* 6. Discounts (Owner Only) */}
      {activeTab === 'discounts' && isOwner ? (
        <div className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Tag className="h-5 w-5 text-[#E8A33D]" />
            <h2 className="font-story text-2xl text-[#1F5C4A]">کدهای تخفیف فعال</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {discounts.map((d) => (
              <div key={d.id} className="rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-xl bg-[#1F5C4A] px-3 py-1 text-sm font-extrabold text-white">
                    {d.code}
                  </span>
                  <span className="text-xs font-bold text-[#6C5E56]">
                    مصرف: {toPersianDigits(d.usedCount)} از {toPersianDigits(d.maxUses)}
                  </span>
                </div>
                <div className="mt-2 text-sm font-bold text-[#2B2420]">
                  {d.type === 'percent'
                    ? `${toPersianDigits(d.value)}٪ تخفیف`
                    : `${formatToman(d.value)} تخفیف`}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* 7. Settings (Owner Only) */}
      {activeTab === 'settings' && isOwner ? (
        <div className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-[#1F5C4A]" />
            <h2 className="font-story text-2xl text-[#1F5C4A]">تنظیمات پرداخت و سامانه</h2>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateBankSettings({
                cardNumber: cardDraft,
                iban: ibanDraft,
                accountHolder: holderDraft,
              });
            }}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div>
              <label className="mb-1 block text-xs font-bold text-[#6C5E56]">شماره کارت مقصد</label>
              <input
                type="text"
                dir="ltr"
                value={cardDraft}
                onChange={(e) => setCardDraft(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-left text-sm font-bold outline-none"
              />
              <span className="text-[11px] text-[#6C5E56]">{formatCardMask(cardDraft)}</span>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#6C5E56]">شماره شبا</label>
              <input
                type="text"
                dir="ltr"
                value={ibanDraft}
                onChange={(e) => setIbanDraft(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-left text-sm font-bold outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#6C5E56]">نام صاحب حساب</label>
              <input
                type="text"
                value={holderDraft}
                onChange={(e) => setHolderDraft(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-4 text-sm font-bold outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="min-h-[48px] w-full rounded-2xl bg-[#1F5C4A] px-6 text-sm font-extrabold text-white hover:bg-[#164437]"
              >
                ذخیره تنظیمات حساب مقصد
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* 8. Audit Logs (Owner Only) */}
      {activeTab === 'audit' && isOwner ? (
        <div className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#1F5C4A]" />
            <h2 className="font-story text-2xl text-[#1F5C4A]">گزارش فعالیت حساس (Audit Log)</h2>
          </div>
          <div className="space-y-2.5">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FBF6EE] px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-bold text-[#2B2420]">
                    {log.action} • {log.targetLabel}
                  </div>
                  <div className="text-xs text-[#6C5E56]">
                    {log.actorName} — {log.details}
                  </div>
                </div>
                <span className="text-xs text-[#6C5E56]">{formatJalaliDateTime(log.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Zoom Receipt Modal */}
      {zoomReceiptUrl ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setZoomReceiptUrl(null)}
        >
          <div className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-3xl bg-white p-2">
            <button
              type="button"
              onClick={() => setZoomReceiptUrl(null)}
              className="absolute left-4 top-4 rounded-full bg-black/60 p-2 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <Image
              src={zoomReceiptUrl}
              alt="بزرگ‌نمایی فیش"
              width={900}
              height={700}
              unoptimized
              className="max-h-[85vh] w-auto rounded-2xl object-contain"
            />
          </div>
        </div>
      ) : null}

      {/* Reject Order with Predefined Reason Modal */}
      {rejectTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="animate-fade-up w-full max-w-md rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-6 shadow-2xl">
            <h3 className="font-story text-2xl text-rose-800">رد فیش سفارش {rejectTarget.code}</h3>
            <p className="mt-1 text-xs text-[#6C5E56]">
              دلیل آماده را انتخاب یا ویرایش کنید تا برای کاربر نمایش داده شود:
            </p>
            <div className="mt-4 space-y-2">
              {REJECTION_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setRejectReason(reason)}
                  className={`w-full rounded-2xl border px-3.5 py-2.5 text-right text-xs font-bold transition ${
                    rejectReason === reason
                      ? 'border-rose-400 bg-rose-50 text-rose-900'
                      : 'border-[#E7DCCB] bg-[#FBF6EE] text-[#2B2420]'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="mt-3 w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] p-3 text-sm outline-none"
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  rejectOrder(rejectTarget.id, rejectReason);
                  setRejectTarget(null);
                }}
                className="min-h-[48px] flex-1 rounded-2xl bg-rose-700 text-sm font-bold text-white"
              >
                تأیید رد فیش
              </button>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="min-h-[48px] rounded-2xl border border-[#E7DCCB] px-4 text-sm font-bold text-[#6C5E56]"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
