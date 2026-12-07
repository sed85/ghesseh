'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Check,
  Copy,
  CreditCard,
  FileImage,
  Sparkles,
  Tag,
  Upload,
} from 'lucide-react';
import { usePrototype } from '@/context/PrototypeContext';
import { EmptyStateCard } from '@/components/PageStateViews';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import {
  formatCardMask,
  formatToman,
  numberToPersianWordsToman,
  toPersianDigits,
} from '@/lib/format';
import { withBasePath } from '@/lib/serverConfig';

export default function CheckoutPage() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const { orders, discounts, bankSettings, submitReceipt, showToast } = usePrototype();

  const order = orders.find((o) => o.id === params.orderId);

  const [couponInput, setCouponInput] = useState('');
  const [appliedDiscountRial, setAppliedDiscountRial] = useState(0);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string>('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [paidAtLabel, setPaidAtLabel] = useState('');
  const [bankRef, setBankRef] = useState('');

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyStateCard
          title="سفارش پیدا نشد"
          description="لطفاً از فروشگاه یک پک قصه را برای خرید انتخاب کنید."
          ctaLabel="رفتن به فروشگاه"
          ctaHref="/shop"
        />
      </div>
    );
  }

  const finalTotalRial = Math.max(0, order.totalRial - appliedDiscountRial);

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored in restricted iframe
    }
    setCopiedKey(key);
    showToast(`${label} کپی شد.`, 'success');
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const matched = discounts.find((d) => d.active && d.code.toUpperCase() === code);
    if (!matched) {
      showToast('کد تخفیف معتبر نیست. کدهای آزمایشی: GHESSEH20 یا BAHAR50', 'warning');
      return;
    }
    const discountAmount =
      matched.type === 'percent'
        ? Math.round((order.totalRial * matched.value) / 100)
        : Math.min(order.totalRial, matched.value);
    setAppliedDiscountRial(discountAmount);
    setAppliedCouponCode(matched.code);
    showToast(`کد تخفیف ${matched.code} اعمال شد!`, 'success');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptPreview) {
      showToast('لطفاً تصویر فیش واریزی را بارگذاری کنید (یا فیش نمونه را بزنید).', 'warning');
      return;
    }
    submitReceipt(order.id, {
      fileName: receiptFileName || 'receipt-sample.png',
      imageUrl: receiptPreview,
      cardLast4: cardLast4.trim() || undefined,
      paidAtLabel: paidAtLabel.trim() || undefined,
      bankRef: bankRef.trim() || undefined,
    });
    router.push(`/orders/${order.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold text-[#1F5C4A]">پرداخت کارت‌به‌کارت امن</span>
          <h1 className="font-story text-3xl text-[#2B2420]">تکمیل سفارش {order.code}</h1>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Order Summary + Amount in Numbers & Persian Words */}
      <section className="rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <Image
            src={order.productCover}
            alt={order.productTitle}
            width={256}
            height={144}
            sizes="128px"
            className="aspect-video w-32 rounded-2xl bg-[#F4EBDD] object-cover"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-story text-2xl text-[#1F5C4A]">{order.productTitle}</h2>
            <p className="mt-1 text-xs text-[#6C5E56]">
              کد پیگیری سفارش: <strong className="text-[#2B2420]">{order.code}</strong>
            </p>
          </div>
          <div className="text-left">
            <div className="text-2xl font-extrabold text-[#1F5C4A]">{formatToman(finalTotalRial)}</div>
            <div className="text-xs font-bold text-[#8E5608]">
              به حروف: {numberToPersianWordsToman(finalTotalRial)}
            </div>
          </div>
        </div>

        {/* Coupon Box */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F4EBDD] pt-4">
          <div className="relative flex-1">
            <Tag className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C5E56]" />
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="کد تخفیف (مثلاً GHESSEH20 یا BAHAR50)"
              className="min-h-[46px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] pr-10 pl-4 text-sm outline-none focus:border-[#1F5C4A]"
            />
          </div>
          <button
            type="button"
            onClick={handleApplyCoupon}
            className="min-h-[46px] rounded-2xl bg-[#F4EBDD] px-5 text-sm font-bold text-[#2B2420] hover:bg-[#e7dac5]"
          >
            اعمال کد
          </button>
          {appliedCouponCode ? (
            <span className="text-xs font-bold text-[#1F5C4A]">
              کد {appliedCouponCode} ({formatToman(appliedDiscountRial)} تخفیف)
            </span>
          ) : null}
        </div>
      </section>

      {/* Destination Bank Card & IBAN with Big Copy Buttons */}
      <section className="space-y-4 rounded-3xl border border-[#1F5C4A]/25 bg-[#E5F0EC]/70 p-5 shadow-sm">
        <div className="flex items-center gap-2 text-[#1F5C4A]">
          <CreditCard className="h-5 w-5" />
          <h2 className="font-story text-2xl">اطلاعات حساب مقصد جهت واریز</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#1F5C4A]/20 bg-[#FFFDF9] p-4">
            <div className="text-xs font-bold text-[#6C5E56]">شماره کارت ({bankSettings.bankName})</div>
            <div dir="ltr" className="mt-1 text-lg font-extrabold tracking-wider text-[#2B2420]">
              {formatCardMask(bankSettings.cardNumber)}
            </div>
            <button
              type="button"
              onClick={() => handleCopy('card', bankSettings.cardNumber, 'شماره کارت')}
              className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1F5C4A] text-sm font-bold text-white transition hover:bg-[#164437]"
            >
              {copiedKey === 'card' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedKey === 'card' ? 'کپی شد!' : 'کپی شماره کارت'}</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[#1F5C4A]/20 bg-[#FFFDF9] p-4">
            <div className="text-xs font-bold text-[#6C5E56]">شماره شبا • به نام {bankSettings.accountHolder}</div>
            <div dir="ltr" className="mt-1 truncate text-sm font-extrabold text-[#2B2420]">
              {bankSettings.iban}
            </div>
            <button
              type="button"
              onClick={() => handleCopy('iban', bankSettings.iban, 'شماره شبا')}
              className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#E8A33D] text-sm font-bold text-[#2B2420] transition hover:bg-[#d8942e]"
            >
              {copiedKey === 'iban' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedKey === 'iban' ? 'کپی شد!' : 'کپی شماره شبا'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Receipt Upload Form */}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-[#E7DCCB] bg-[#FFFDF9] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-story text-2xl text-[#2B2420]">بارگذاری تصویر فیش واریزی</h2>
          <button
            type="button"
            onClick={() => {
              setReceiptPreview(withBasePath('/images/cover-lantern.webp'));
              setReceiptFileName('sample-bank-receipt.jpg');
              setCardLast4('۴۸۱۲');
              setPaidAtLabel('۱۳:۲۵');
              setBankRef('۸۴۹۲۰۱۴۵');
              showToast('فیش آزمایشی بارگذاری شد؛ می‌توانید ارسال را بزنید.', 'info');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FDF2DD] px-3 py-1.5 text-xs font-bold text-[#8E5608] hover:bg-[#fae7c2]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>پر کردن با فیش آزمایشی</span>
          </button>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#D6C7B2] bg-[#FBF6EE] p-6 text-center transition hover:border-[#1F5C4A]">
          {receiptPreview ? (
            <div className="space-y-3">
              <Image
                src={receiptPreview}
                alt="پیش‌نمایش فیش"
                width={480}
                height={320}
                unoptimized
                className="mx-auto max-h-56 w-auto rounded-2xl object-contain shadow-sm"
              />
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F5C4A]">
                <FileImage className="h-4 w-4" />
                {receiptFileName} (برای تغییر کلیک کنید)
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="mx-auto h-8 w-8 text-[#1F5C4A]" />
              <div className="text-sm font-bold text-[#2B2420]">
                تصویر فیش واریزی را انتخاب کنید
              </div>
              <div className="text-xs text-[#6C5E56]">
                فرمت‌های مجاز: JPG / PNG / HEIC / PDF تا {toPersianDigits(10)} مگابایت
              </div>
            </div>
          )}
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#6C5E56]">۴ رقم آخر کارت مبدأ (اختیاری)</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={cardLast4}
              onChange={(e) => setCardLast4(e.target.value)}
              placeholder="مثلاً ۴۸۱۲"
              className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3.5 text-sm outline-none focus:border-[#1F5C4A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#6C5E56]">ساعت واریز (اختیاری)</label>
            <input
              type="text"
              value={paidAtLabel}
              onChange={(e) => setPaidAtLabel(e.target.value)}
              placeholder="مثلاً ۱۳:۲۵"
              className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3.5 text-sm outline-none focus:border-[#1F5C4A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#6C5E56]">شماره پیگیری بانکی (اختیاری)</label>
            <input
              type="text"
              value={bankRef}
              onChange={(e) => setBankRef(e.target.value)}
              placeholder="مثلاً ۸۴۹۲۰۱۴۵"
              className="min-h-[48px] w-full rounded-2xl border border-[#E7DCCB] bg-[#FBF6EE] px-3.5 text-sm outline-none focus:border-[#1F5C4A]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link href={`/orders/${order.id}`} className="text-sm font-bold text-[#6C5E56] hover:underline">
            مشاهده وضعیت سفارش
          </Link>
          <button
            type="submit"
            className="min-h-[56px] flex-1 rounded-2xl bg-[#1F5C4A] px-8 text-base font-extrabold text-white shadow-md transition hover:bg-[#164437] sm:flex-none"
          >
            ارسال فیش واریزی
          </button>
        </div>
      </form>
    </div>
  );
}
